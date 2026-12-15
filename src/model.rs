use crate::Result;
use serde::{Deserialize, Serialize};
use serde_json::{Value, json};
#[derive(Serialize, Deserialize, Default, Clone)]
pub struct Gate {
    pub id: String,
    pub wallet: String,
    pub title: String,
    pub price: u64,
    pub currency: String,
    pub provider: String,
    pub description: String,
    pub remember: bool,
    pub file: bool,
    pub url: String,
    pub headers: String,
    pub created: u64,
    pub revision: String,
}
impl Gate {
    pub fn public(&self) -> Value {
        json!({"id":self.id,"memo":self.title,"amount":display(self.price,&self.currency),"currency":self.currency,"fiat_provider":if self.provider.is_empty(){Value::Null}else{json!(self.provider)},"description":self.description,"remembers":self.remember,"kind":if self.file{"file"}else{"url"}})
    }
    pub fn owner(&self) -> Value {
        let mut v = self.public();
        v["wallet"] = json!(self.wallet);
        v["time"] = json!(self.created);
        v["url"] = json!(self.url);
        v["has_headers"] = json!(self.headers != "{}");
        v
    }
    pub fn validate(
        &self,
        wallets: &[Value],
        currencies: &[String],
        providers: &[String],
    ) -> Result<()> {
        if !wallets.iter().any(|w| w["value"] == self.wallet) {
            return Err("Select a receiving wallet.");
        }
        if self.currency != "sat" && !currencies.contains(&self.currency) {
            return Err("Unsupported currency.");
        }
        if !self.provider.is_empty()
            && (self.currency == "sat" || !providers.contains(&self.provider))
        {
            return Err("Unavailable fiat provider.");
        }
        if self.description.len() > 2000
            || self.title.trim().is_empty()
            || self.title.len() > 128
            || self.title.chars().any(|c| c.is_control())
        {
            return Err("Invalid title or description.");
        }
        validate_url(&self.url, self.file)
    }
}
#[derive(Serialize, Deserialize, Default, Clone)]
pub struct Order {
    pub id: String,
    pub gate: String,
    pub wallet: String,
    pub provider: String,
    pub price: u64,
    pub currency: String,
    pub revision: String,
    pub hash: String,
    pub msat: u64,
    pub paid: bool,
    pub proof: String,
    pub created: u64,
}
impl Order {
    pub fn verify(&self, g: &Gate, token: &str) -> Result<()> {
        if self.proof.is_empty()
            || token != self.proof
            || self.hash.is_empty()
            || self.gate != g.id
            || self.wallet != g.wallet
            || self.revision != g.revision
            || self.msat == 0
        {
            return Err("Invalid receipt.");
        }
        Ok(())
    }
    pub fn event(&self, v: &Value) -> Result<()> {
        if v["walletId"] != self.wallet
            || v["extra"]["source_id"] != self.id
            || v["extension"] != "paygate"
            || v["status"] != "success"
            || v["pending"] != false
            || v["paymentHash"] != self.hash
            || v["amount"] != self.msat
            || self.msat == 0
        {
            return Err("Unmatched payment.");
        }
        Ok(())
    }
    pub fn settle(&mut self, paid: bool, pending: bool, failed: bool, amount: i64) -> Result<bool> {
        if self.hash.is_empty() || self.msat == 0 || amount <= 0 || amount as u64 != self.msat {
            return Err("Invoice amount mismatch.");
        }
        if !paid || pending || failed {
            return Ok(false);
        }
        self.paid = true;
        Ok(true)
    }
}
pub fn key<'a>(v: &'a Value, k: &str) -> Result<&'a str> {
    v[k].as_str()
        .filter(|s| !s.trim().is_empty() && s.len() <= 128 && !s.chars().any(char::is_control))
        .ok_or("Invalid identifier.")
}
pub fn minor(input: &Value, currency: &str) -> Result<u64> {
    let raw = if let Some(s) = input.as_str() {
        s.to_owned()
    } else if input.is_number() {
        input.to_string()
    } else {
        return Err("Invalid price.");
    };
    let (whole, frac) = raw.split_once('.').unwrap_or((&raw, ""));
    if whole.is_empty()
        || !whole
            .bytes()
            .chain(frac.bytes())
            .all(|c| c.is_ascii_digit())
        || frac.len() > 2
    {
        return Err("Use a nonnegative amount with at most two decimals.");
    }
    let whole = whole
        .parse::<u64>()
        .ok()
        .filter(|v| *v <= 100_000_000)
        .ok_or("Price exceeds limit.")?;
    let digits = format!("{frac:0<2}")
        .parse::<u64>()
        .map_err(|_| "Invalid decimals.")?;
    if currency == "sat" {
        if digits != 0 {
            return Err("Use whole satoshis.");
        }
        return Ok(whole);
    }
    Ok(whole * 100 + digits)
}
pub fn display(units: u64, currency: &str) -> f64 {
    if currency == "sat" {
        units as f64
    } else {
        units as f64 / 100.0
    }
}
pub fn validate_url(link: &str, file: bool) -> Result<()> {
    let raw = link
        .strip_prefix("https://")
        .ok_or("Use an HTTPS destination.")?;
    let authority = raw.split(['/', '?', '#']).next().unwrap_or_default();
    let (host, port) = authority.split_once(':').unwrap_or((authority, "443"));
    if link.len() > 2048
        || link
            .chars()
            .any(|c| c.is_whitespace() || c.is_control() || c == '\\')
        || host.is_empty()
        || !host
            .bytes()
            .all(|c| c.is_ascii_alphanumeric() || c == b'.' || c == b'-')
        || port.parse::<u16>().unwrap_or_default() == 0
    {
        return Err("Invalid URL.");
    }
    if file
        && (host == "localhost"
            || host.ends_with(".localhost")
            || !host.contains('.')
            || host.parse::<std::net::IpAddr>().is_ok()
            || raw.contains('#'))
    {
        return Err("Use an approved public file host.");
    }
    Ok(())
}
