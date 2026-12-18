use crate::{files, model::*};
use serde_json::json;
fn gate() -> Gate {
    Gate {
        id: "gate".into(),
        wallet: "wallet".into(),
        url: "https://example.org/secret".into(),
        title: "Article".into(),
        currency: "sat".into(),
        price: 42,
        revision: "version".into(),
        headers: r#"{"authorization":"hidden"}"#.into(),
        ..Default::default()
    }
}
fn order() -> Order {
    Order {
        id: "order".into(),
        gate: "gate".into(),
        wallet: "wallet".into(),
        msat: 42000,
        hash: "hash".into(),
        proof: "key".into(),
        revision: "version".into(),
        ..Default::default()
    }
}
#[test]
fn amounts() {
    assert_eq!(minor(&json!(1.02), "EUR"), Ok(102));
    assert_eq!(minor(&json!("0.10"), "USD"), Ok(10));
    assert_eq!(minor(&json!(0), "sat"), Ok(0));
    for val in [
        json!(-1),
        json!(0.1),
        json!(false),
        json!(""),
        json!("2e4"),
        json!(100000001),
    ] {
        assert!(minor(&val, "sat").is_err())
    }
    assert!(minor(&json!("1.005"), "USD").is_err());
}
#[test]
fn authority() {
    let mut g = gate();
    assert!(g.validate(&[], &[], &[]).is_err());
    let wallets = [json!({"value":"wallet"})];
    g.validate(&wallets, &[], &[]).unwrap();
    g.provider = "other".into();
    assert!(g.validate(&wallets, &[], &[]).is_err());
    g.currency = "USD".into();
    g.validate(&wallets, &["USD".into()], &["other".into()])
        .unwrap();
}
#[test]
fn redaction() {
    let g = gate();
    let v = g.public();
    for k in ["wallet", "url", "headers", "revision"] {
        assert!(v.get(k).is_none())
    }
    assert!(!g.owner().to_string().contains("hidden"));
    assert!(!v.to_string().contains("secret"))
}
#[test]
fn receipt_binding() {
    let mut g = gate();
    let o = order();
    o.verify(&g, "key").unwrap();
    assert!(o.verify(&g, "hash").is_err());
    g.revision = "changed".into();
    assert!(o.verify(&g, "key").is_err());
    let mut g = gate();
    g.id = "other".into();
    assert!(o.verify(&g, "key").is_err());
    let copy: Order = serde_json::from_value(json!(&o)).unwrap();
    copy.verify(&gate(), "key").unwrap()
}
#[test]
fn settlement() {
    let mut o = order();
    for amount in [-42000, 0, 41000, 43000] {
        assert!(o.settle(true, false, false, amount).is_err())
    }
    assert!(!o.settle(true, true, false, 42000).unwrap());
    assert!(!o.settle(true, false, true, 42000).unwrap());
    assert!(!o.paid);
    assert!(o.settle(true, false, false, 42000).unwrap());
    assert!(o.settle(true, false, false, 42000).unwrap());
}
#[test]
fn events() {
    let v = json!({"extension":"paygate","paymentHash":"hash","walletId":"wallet","extra":{"source_id":"order"},"amount":42000,"pending":false,"status":"success"});
    order().event(&v).unwrap();
    for k in [
        "extension",
        "amount",
        "paymentHash",
        "walletId",
        "extra",
        "pending",
        "status",
    ] {
        let mut bad = v.clone();
        bad[k] = json!(-42000);
        assert!(order().event(&bad).is_err())
    }
}
#[test]
fn protected_destinations() {
    for link in [
        "https://a@b/c",
        "https://127.0.0.1/file",
        "https://localhost/a",
        "file:///tmp/x",
        "http://example.org",
        "https://{version}/a",
    ] {
        assert!(validate_url(link, true).is_err())
    }
    for name in [
        "Host",
        "Range",
        "Cookie",
        "Connection",
        "X-Forwarded-Host",
        "Authorization\n",
    ] {
        assert!(files::headers(&json!({name:"value"})).is_err())
    }
    assert!(files::headers(&json!({"Authorization":"Basic test\r\nX-Test: a"})).is_err());
    assert_eq!(
        files::version("https://example.org/{version}", &json!({"version":"v2"})).unwrap(),
        "https://example.org/v2"
    );
    assert!(files::version("a/{version}", &json!({"version":"../secret"})).is_err())
}
#[test]
fn ranged_content() {
    let h = [("Content-Range".into(), "bytes 10-19/30".into())];
    assert_eq!(files::range(&h, 10, 10), Ok(30));
    assert!(files::range(&h, 5, 10).is_err());
    assert!(files::range(&h, 10, 11).is_err());
    assert_eq!(files::decoded_size("YQ=="), Ok(1));
    assert_eq!(files::decoded_size("YWI="), Ok(2));
    assert!(files::decoded_size("Y").is_err());
}

#[test]
fn attachments_use_fixed_safe_names_and_exact_bytes() {
    let text =
        files::attachment("text/plain; charset=utf-8", "paid ⚡".as_bytes().to_vec()).unwrap();
    assert_eq!(
        text,
        json!({"status":200,"download":{"filename":"paygate.txt","content_type":"text/plain","encoding":"utf-8"},"body":"paid ⚡"})
    );
    let image = files::attachment("image/png", vec![0, 255, 1]).unwrap();
    assert_eq!(image["body"], "AP8B");
    assert_eq!(image["download"]["encoding"], "base64");
}

#[test]
fn attachment_bounds_and_unsupported_types() {
    assert!(files::attachment("application/octet-stream", vec![1]).is_err());
    assert!(files::attachment("application/pdf", vec![1]).is_err());
    assert!(files::attachment("text/html", vec![1]).is_err());
    assert!(files::attachment("text/plain", vec![0xff]).is_err());
    assert!(files::attachment("text/plain", vec![]).is_err());
    assert!(files::attachment("text/plain", vec![65; 524288]).is_ok());
    assert!(files::attachment("text/plain", vec![65; 524289]).is_err());
}
