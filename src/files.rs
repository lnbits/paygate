use crate::{Result, lnbits::extension::host as wit, model::Gate};
use serde_json::{Value, json};
use std::collections::BTreeMap;

const CHUNK: u64 = 64 * 1024;
const MAX_DOWNLOAD: u64 = 512 * 1024;

pub fn headers(raw: &Value) -> Result<String> {
    let mut clean = BTreeMap::new();
    for (key, value) in raw
        .as_object()
        .filter(|x| x.len() <= 16)
        .ok_or("Invalid headers.")?
    {
        let name = key.to_ascii_lowercase();
        let val = value.as_str().ok_or("Header value must be text.")?;
        if name.is_empty()
            || name.len() > 64
            || !name.bytes().all(|c| c.is_ascii_alphanumeric() || c == b'-')
            || !(matches!(name.as_str(), "authorization" | "accept" | "private-token")
                || name.starts_with("x-"))
            || matches!(
                name.as_str(),
                "x-forwarded-host" | "x-forwarded-for" | "x-original-url" | "x-rewrite-url"
            )
            || val.len() > 2048
            || val.chars().any(char::is_control)
            || clean.insert(name, val).is_some()
        {
            return Err("Unsupported file header.");
        }
    }
    Ok(json!(clean).to_string())
}
pub fn version(url: &str, v: &Value) -> Result<String> {
    if !url.contains("{version}") {
        return Ok(url.into());
    }
    let text = v["version"]
        .as_str()
        .filter(|s| {
            !s.is_empty()
                && s.len() <= 64
                && *s != "."
                && *s != ".."
                && s.bytes()
                    .all(|b| b.is_ascii_alphanumeric() || b"._-".contains(&b))
        })
        .ok_or("Invalid version.")?;
    Ok(url.replace("{version}", text))
}
pub fn chunk(g: &Gate, v: &Value) -> Result {
    if !g.file {
        return Err("File unavailable.");
    }
    let start = v["offset"]
        .as_u64()
        .filter(|n| *n <= u32::MAX as u64)
        .ok_or("Invalid file offset.")?;
    let expected = if start == 0 {
        None
    } else {
        Some(strong_tag(v["etag"].as_str())?)
    };
    let response = fetch(g, v, start, expected)?;
    let (bytes, total, tag) = validate_part(&response, start, expected, CHUNK)?;
    Ok(json!({"offset":start,"bytes":bytes,"total":total,"etag":tag,"content":response.body}))
}
pub fn range(headers: &[(String, String)], start: u64, size: u64) -> Result<u64> {
    let (span, total) = headers
        .iter()
        .find(|(k, _)| k.eq_ignore_ascii_case("content-range"))
        .and_then(|(_, v)| v.strip_prefix("bytes "))
        .and_then(|v| v.split_once('/'))
        .ok_or("Missing byte range.")?;
    let total = total.parse::<u64>().map_err(|_| "Invalid length.")?;
    if total > u32::MAX as u64 + 1
        || size == 0
        || size > CHUNK
        || start.checked_add(size).is_none_or(|n| n > total)
        || span != format!("{start}-{}", start + size - 1)
    {
        return Err("Inconsistent byte range.");
    }
    Ok(total)
}
pub fn decoded_size(s: &str) -> Result<u64> {
    if !s.len().is_multiple_of(4) || s.is_empty() {
        return Err("Invalid protected file.");
    }
    Ok((s.len() / 4 * 3 - s.bytes().rev().take(2).filter(|c| *c == b'=').count()) as u64)
}

pub fn download(g: &Gate, v: &Value) -> Result {
    use base64::{Engine, engine::general_purpose::STANDARD};
    if !g.file {
        return Err("File unavailable.");
    }
    let mut bytes = Vec::new();
    let mut snapshot: Option<(u64, String, String)> = None;
    loop {
        let start = bytes.len() as u64;
        let expected = snapshot.as_ref().map(|(_, tag, _)| tag.as_str());
        let response = fetch(g, v, start, expected)?;
        let (size, total, tag) = validate_part(&response, start, expected, MAX_DOWNLOAD)?;
        if total > MAX_DOWNLOAD {
            return Err("Use the range client for files above 512 KiB.");
        }
        let mime = header(&response.headers, "content-type").ok_or("Missing file type.")?;
        if let Some((length, _, original_type)) = &snapshot
            && (*length != total || original_type != mime)
        {
            return Err("File changed during download.");
        }
        let part = STANDARD
            .decode(&response.body)
            .map_err(|_| "Invalid file data.")?;
        bytes.extend_from_slice(&part);
        if bytes.len() as u64 == total {
            return attachment(mime, bytes);
        }
        // Bound browser requests to eight full-size ranges, except the last.
        if size != CHUNK {
            return Err("Use the range client for this source.");
        }
        snapshot = Some((
            total,
            tag.ok_or("Missing file version.")?.to_owned(),
            mime.to_owned(),
        ));
    }
}

pub fn attachment(content_type: &str, bytes: Vec<u8>) -> Result {
    use base64::{Engine, engine::general_purpose::STANDARD};
    if bytes.is_empty() || bytes.len() as u64 > MAX_DOWNLOAD {
        return Err("Invalid file length.");
    }
    let mime = content_type
        .split(';')
        .next()
        .unwrap_or("")
        .trim()
        .to_ascii_lowercase();
    let (suffix, binary) = match mime.as_str() {
        "text/plain" => ("txt", false),
        "text/csv" => ("csv", false),
        "application/json" => ("json", false),
        "image/png" => ("png", true),
        "image/jpeg" => ("jpg", true),
        "image/webp" => ("webp", true),
        _ => return Err("Use the range client for this file type."),
    };
    let (encoding, body) = if binary {
        ("base64", STANDARD.encode(bytes))
    } else {
        (
            "utf-8",
            String::from_utf8(bytes).map_err(|_| "Invalid UTF-8.")?,
        )
    };
    Ok(
        json!({"status":200,"download":{"filename":format!("paygate.{suffix}"),"content_type":mime,"encoding":encoding},"body":body}),
    )
}

fn fetch(g: &Gate, v: &Value, start: u64, etag: Option<&str>) -> Result<wit::HttpResponseData> {
    let saved: BTreeMap<String, String> =
        serde_json::from_str(&g.headers).map_err(|_| "Invalid stored headers.")?;
    let mut headers: Vec<_> = saved.into_iter().collect();
    headers.push((
        "Range".into(),
        format!("bytes={start}-{}", start + CHUNK - 1),
    ));
    headers.push(("Accept-Encoding".into(), "identity".into()));
    if let Some(tag) = etag {
        headers.push(("If-Match".into(), tag.to_owned()));
    }
    let url = version(&g.url, v)?;
    let response = wit::http_request(&wit::HttpRequestOptions {
        method: "GET".into(),
        url,
        headers,
        body: None,
        response_encoding: Some("base64".into()),
    });
    Ok(response)
}

fn header<'a>(headers: &'a [(String, String)], key: &str) -> Option<&'a str> {
    headers
        .iter()
        .find(|(k, _)| k.eq_ignore_ascii_case(key))
        .map(|(_, v)| v.trim())
}

// Accept a single strong ETag only. Lists and wildcards would relax If-Match.
fn strong_tag(value: Option<&str>) -> Result<&str> {
    let tag = value.ok_or("Missing file version.")?;
    if !(3..=256).contains(&tag.len())
        || !tag.starts_with('"')
        || !tag.ends_with('"')
        || !tag.as_bytes()[1..tag.len() - 1]
            .iter()
            .all(|b| matches!(b, b'!' | b'#'..=b'~'))
    {
        return Err("Invalid file version.");
    }
    Ok(tag)
}

fn validate_part<'a>(
    response: &'a wit::HttpResponseData,
    start: u64,
    expected: Option<&str>,
    max_full_size: u64,
) -> Result<(u64, u64, Option<&'a str>)> {
    let headers = &response.headers;
    if header(headers, "content-encoding").is_some_and(|v| !v.eq_ignore_ascii_case("identity")) {
        return Err("Unsupported file encoding.");
    }
    let size = decoded_size(&response.body)?;
    let total = match response.status_code {
        200 if start == 0
            && size <= max_full_size
            && header(headers, "content-range").is_none() =>
        {
            size
        }
        206 => range(headers, start, size)?,
        _ => return Err("Protected file unavailable."),
    };
    // A single complete response needs no validator. Every continuation must
    // echo the first range's ETag, even if the origin ignores If-Match.
    let tag = if start > 0 || size < total {
        let tag = strong_tag(header(headers, "etag"))?;
        if start > 0 && Some(tag) != expected {
            return Err("File changed during download.");
        }
        Some(tag)
    } else {
        None
    };
    Ok((size, total, tag))
}

#[cfg(test)]
mod tests {
    use super::*;

    #[test]
    fn only_a_single_strong_validator_is_accepted() {
        assert_eq!(strong_tag(Some("\"book-1\"")), Ok("\"book-1\""));
        assert!(strong_tag(None).is_err());
        for tag in [
            "*",
            "W/\"weak\"",
            "\"\"",
            "\"one\", \"two\"",
            "\"line\r\nbreak\"",
            "plain",
        ] {
            assert!(strong_tag(Some(tag)).is_err());
        }
    }

    #[test]
    fn reject_changed_or_ambiguous_ranges_before_sending_bytes() {
        let mut part = wit::HttpResponseData {
            status_code: 206,
            headers: vec![
                ("Content-Range".into(), "bytes 1-1/2".into()),
                ("ETag".into(), "\"v1\"".into()),
            ],
            body: "YQ==".into(),
        };
        let expected = Some("\"v1\"");
        assert_eq!(
            validate_part(&part, 1, expected, CHUNK),
            Ok((1, 2, expected))
        );
        assert!(validate_part(&part, 1, Some("\"v2\""), CHUNK).is_err());
        assert!(validate_part(&part, 1, None, CHUNK).is_err());
        part.headers.pop();
        assert!(validate_part(&part, 1, expected, CHUNK).is_err());
        part.status_code = 200;
        assert!(validate_part(&part, 0, None, CHUNK).is_err());
        part.headers.clear();
        assert_eq!(validate_part(&part, 0, None, CHUNK), Ok((1, 1, None)));
        part.headers
            .push(("Content-Encoding".into(), "gzip".into()));
        assert!(validate_part(&part, 0, None, CHUNK).is_err());
    }
}
