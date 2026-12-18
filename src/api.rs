use crate::{
    Result, files,
    host::*,
    lnbits::extension::{host as wit, utils_currencies as currencies},
    model::*,
};
use serde_json::{Value, json};

pub fn options(_: Value) -> Result {
    Ok(
        json!({"wallets":wallets(),"currencies":currencies::list_currencies().currencies,"providers":wit::list_fiat_providers().providers}),
    )
}
pub fn paywalls(v: Value) -> Result {
    let mut rows: Vec<Gate> = vec![];
    loop {
        let next: Vec<Gate> = page("gates", json!({}), "created", 100, rows.len() as u32, None)?;
        let done = next.len() < 100;
        rows.extend(next);
        if done {
            break;
        }
    }
    rows.reverse();
    Ok(json!(
        rows.iter()
            .filter(|g| v["wallet"].as_str().is_none_or(|w| w == g.wallet))
            .map(Gate::owner)
            .collect::<Vec<_>>()
    ))
}
pub fn create_gate(v: Value) -> Result {
    save(v, None)
}
pub fn edit_gate(v: Value) -> Result {
    let g = gate(&v)?;
    save(v, Some(g))
}
pub fn delete_gate(v: Value) -> Result {
    let g = gate(&v)?;
    transaction(|tx| {
        remove("gates", &g.id, tx)?;
        Ok(Value::Null)
    })
}
pub fn display(v: Value) -> Result {
    Ok(gate(&v)?.public())
}
pub fn fixed(v: Value) -> Result {
    let g = gate(&v)?;
    if v["amount"].is_null() {
        return Ok(
            json!({"amount":crate::model::display(g.price,&g.currency),"currency":g.currency}),
        );
    }
    let min = if g.currency == "sat" {
        g.price
    } else {
        currencies::fiat_to_sats(&currencies::Conversion {
            currency: g.currency.clone(),
            amount: crate::model::display(g.price, &g.currency),
        })
        .amount_sat
    };
    issue(&g, "sat", minor(&v["amount"], "sat")?, min, false)
}
pub fn buy(v: Value) -> Result {
    let g = gate(&v)?;
    let price = minor(&v["amount"], &g.currency)?;
    issue(&g, &g.currency, price, g.price, v["pay_in_fiat"] == true)
}
pub fn check(v: Value) -> Result {
    let g = gate(&v)?;
    if !authorized(&v, &g)? {
        return Ok(json!({"paid":false}));
    }
    if g.file {
        return Ok(
            json!({"paid":true,"file":true,"versioned":g.url.contains("{version}"),"remembers":g.remember}),
        );
    }
    Ok(json!({"paid":true,"url":g.url,"remembers":g.remember}))
}
pub fn file_download(v: Value) -> Result {
    let g = gate(&v)?;
    if !authorized(&v, &g)? {
        return Err("Payment required.");
    }
    files::download(&g, &v)
}
pub fn file_chunk(v: Value) -> Result {
    let g = gate(&v)?;
    if !authorized(&v, &g)? {
        return Err("Payment required.");
    }
    files::chunk(&g, &v)
}
pub fn record_payment(evt: Value) -> Result {
    let order: Order = get("orders", key(&evt["extra"], "source_id")?)?;
    order.event(&evt)?;
    Ok(json!({"ok":reconcile(order)?}))
}
fn gate(v: &Value) -> Result<Gate> {
    get("gates", key(v, "gate_id")?)
}
fn save(v: Value, old: Option<Gate>) -> Result {
    let before = old.unwrap_or_default();
    let kind = v["kind"].as_str().unwrap_or("url");
    if !matches!(kind, "file" | "url") {
        return Err("Unsupported paywall type.");
    }
    let file = kind == "file";
    let currency = key(&v, "currency")?;
    let url = v["url"].as_str().ok_or("Missing destination.")?;
    let headers = if !file {
        "{}".into()
    } else if !v["headers"].is_null() {
        files::headers(&v["headers"])?
    } else if before.file && before.url == url {
        before.headers.clone()
    } else {
        "{}".into()
    };
    let mut g = Gate {
        id: if before.id.is_empty() {
            id("gate")
        } else {
            before.id
        },
        wallet: key(&v, "wallet")?.into(),
        title: key(&v, "memo")?.into(),
        price: minor(&v["amount"], currency)?,
        currency: currency.into(),
        provider: v["fiat_provider"].as_str().unwrap_or_default().into(),
        description: v["description"].as_str().unwrap_or_default().into(),
        remember: v["remembers"] == true,
        file,
        url: url.into(),
        headers,
        created: if before.created == 0 {
            now()
        } else {
            before.created
        },
        revision: before.revision,
    };
    if g.revision.is_empty()
        || g.url != before.url
        || g.wallet != before.wallet
        || g.file != before.file
        || g.headers != before.headers
    {
        g.revision = id("version");
    }
    g.validate(
        &wallets(),
        &currencies::list_currencies().currencies,
        &wit::list_fiat_providers().providers,
    )?;
    set("gates", &g)?;
    Ok(g.owner())
}
fn issue(g: &Gate, currency: &str, price: u64, min: u64, fiat: bool) -> Result {
    if price == 0 || price < min {
        return Err("Below the minimum price.");
    }
    if fiat && (currency == "sat" || g.provider.is_empty()) {
        return Err("Fiat checkout unavailable.");
    }
    let amount = crate::model::display(price, currency);
    let mut o = Order {
        id: id("order"),
        gate: g.id.clone(),
        wallet: g.wallet.clone(),
        currency: currency.into(),
        price,
        provider: if fiat {
            g.provider.clone()
        } else {
            String::new()
        },
        revision: g.revision.clone(),
        proof: secret(),
        created: now(),
        ..Default::default()
    };
    set("orders", &o)?;
    let (hash, request, msat) = if fiat {
        let r = wit::create_fiat_invoice_public(&wit::FiatInvoiceRequest {
            source_id: o.id.clone(),
            amount,
            currency: currency.into(),
            memo: g.title.clone(),
        });
        if r.fiat_provider != g.provider || r.amount_msat <= 0 {
            return Err("Invalid provider response.");
        }
        (r.payment_hash, r.payment_request, r.amount_msat as u64)
    } else {
        invoice(&o.id, amount, currency, &g.title)?
    };
    transaction(|tx| {
        if hash.len() != 64 || exists("claims", &hash, tx) {
            return Err("Invalid invoice binding.");
        }
        o.hash = hash;
        o.msat = msat;
        set_in("claims", &json!({"id":o.hash,"order_id":o.id}), Some(tx))?;
        set_in("orders", &o, Some(tx))
    })?;
    Ok(
        json!({"payment_hash":o.hash,"payment_request":request,"receipt":{"order":o.id,"proof":o.proof},"fiat":fiat}),
    )
}
fn authorized(v: &Value, g: &Gate) -> Result<bool> {
    let o: Order = get("orders", key(v, "order")?)?;
    o.verify(g, key(v, "proof")?)?;
    reconcile(o)
}
fn reconcile(mut o: Order) -> Result<bool> {
    let current = status(&o.hash, &o.id);
    if !o.settle(
        current.paid,
        current.pending,
        current.failed,
        current.amount_msat,
    )? {
        return Ok(false);
    }
    transaction(|tx| {
        let binding: Value = get_in("claims", &o.hash, Some(tx))?;
        if binding["order_id"] != o.id {
            return Err("Unbound invoice.");
        }
        let stored: Order = get_in("orders", &o.id, Some(tx))?;
        if stored.hash != o.hash || stored.msat != o.msat {
            return Err("Invoice changed.");
        }
        if !stored.paid {
            set_in("orders", &o, Some(tx))?
        }
        Ok(true)
    })
}
