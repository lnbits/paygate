mod api;
mod files;
mod host;
mod model;

use serde_json::{Value, json};
wit_bindgen::generate!({ path: "wasm/paygate.wit", world: "paygate", generate_all });
struct Extension;
type Result<T = Value> = std::result::Result<T, &'static str>;

fn run(input: String, f: fn(Value) -> Result, http: bool) -> String {
    let result = serde_json::from_str::<Value>(&input)
        .map_err(|_| "Invalid JSON.")
        .and_then(f);
    let response = match result {
        Ok(data) if !http => data,
        Ok(body) => json!({"status":200,"body":body,"headers":{"Cache-Control":"no-store"}}),
        Err(error) => json!({"status":400,"body":{"detail":error}}),
    };
    response.to_string()
}

macro_rules! routes{
    ($($name:ident),*)=>{impl Guest for Extension{
        $(fn $name(input:String)->String{ run(input,api::$name,true) })*
        fn file_download(input:String)->String{ run(input,api::file_download,false) }
        fn record_payment(input:String)->String{run(input,api::record_payment,false)}

    }};
}
routes!(
    options,
    paywalls,
    create_gate,
    edit_gate,
    delete_gate,
    display,
    buy,
    fixed,
    check,
    file_chunk
);
export!(Extension);
#[cfg(test)]
mod tests;
