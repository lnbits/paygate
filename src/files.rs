use crate::{Result, lnbits::extension::host as wit, model::Gate};
use serde_json::{Value, json};
use std::collections::BTreeMap;

const CHUNK: u64 = 64 * 1024;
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
    let response = fetch(g, v, start, None)?;
    let bytes = decoded_size(&response.body)?;
    let total = match response.status_code {
        206 => range(&response.headers, start, bytes)?,
        200 if start == 0 && bytes <= CHUNK => bytes,
        _ => return Err("Protected file unavailable."),
    };
    Ok(json!({"offset":start,"bytes":bytes,"total":total,"content":response.body}))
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

const MAX_DOWNLOAD: u64 = 512 * 1024;

fn header<'a>(headers: &'a [(String, String)], key: &str) -> Option<&'a str> {
    headers
        .iter()
        .find(|(k, _)| k.eq_ignore_ascii_case(key))
        .map(|(_, v)| v.trim())
}

pub fn download(g: &Gate, v: &Value) -> Result {
    use base64::{Engine, engine::general_purpose::STANDARD};
    if !g.file {
        return Err("File unavailable.");
    }
    let mut bytes = Vec::new();
    let mut snapshot: Option<(u64, String)> = None;
    loop {
        let start = bytes.len() as u64;
        let response = fetch(g, v, start, snapshot.as_ref().map(|(_, tag)| tag.as_str()))?;
        let size = decoded_size(&response.body)?;
        let total = match response.status_code {
            200 if start == 0 && size > 0 => size,
            206 => range(&response.headers, start, size)?,
            _ => return Err("Protected file unavailable."),
        };
        if total > MAX_DOWNLOAD {
            return Err("Use the range client for files above 512 KiB.");
        }
        let tag = header(&response.headers, "etag").unwrap_or("");
        if let Some((length, original)) = &snapshot
            && (*length != total || original != tag)
        {
            return Err("File changed during download.");
        }
        let part = STANDARD
            .decode(response.body)
            .map_err(|_| "Invalid file data.")?;
        bytes.extend_from_slice(&part);
        if bytes.len() as u64 == total {
            return attachment(
                header(&response.headers, "content-type").unwrap_or(""),
                bytes,
            );
        }
        // Never combine different revisions or issue unbounded tiny requests.
        if size != CHUNK
            || tag.len() < 3
            || tag.len() > 256
            || !tag.starts_with('"')
            || !tag.ends_with('"')
            || tag.chars().any(char::is_control)
        {
            return Err("Use the range client for this source.");
        }
        snapshot = Some((total, tag.to_owned()));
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
