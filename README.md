# Paygate

A Rust WASM migration of **[LNbits Paywall](https://github.com/lnbits/paywall/tree/e7fa9435f7fc35d1e40253f029586f6e8f461ab1)**. The Vue screens and icon are adapted from the MIT-licensed original.

**Unreleased development build.** Use LNbits [dev e3a66e8035a8708cae1614312dadfe57cd26d21e](https://github.com/lnbits/lnbits/tree/e3a66e8035a8708cae1614312dadfe57cd26d21e). The 1.7.1 release cannot link the compiled guest. It lacks storage transactions, incoming invoice status and public fiat checkout. The manifest's numeric version is insufficient to identify a compatible host. There is no published release or registry entry.

## Missing features

- **Protected file downloads in the browser.** The host cannot stream an attachment to the buyer. For a paid file, the [download client](dev/download.mjs) sends a receipt with each POST and assembles the file from 64 KiB chunks. See [Protected files](#protected-files) for setup and limits. URL paywalls still open in a new tab after the buyer confirms.
- **Legacy download clients.** The host blocks `HEAD` requests and the `paid_sats` response header. A payment hash alone cannot unlock content. Clients must retain the private receipt and submit it in the request body.

![New paywall on a desktop](docs/paywall.png)
<img alt="Mobile customer payment page" src="docs/customer.png" width="285">

## Setup and use

Build the ZIP below. Use the extension manager on an isolated dev instance with a test manifest that references the ZIP and its SHA-256. The automated installation in [dev/host.py](dev/host.py) creates this fixture, accepts the declared permissions and cycles activation. Enable Paygate in your account. Start with empty extension storage. There is no import of Python data.

1. Select **New paywall**, an owned receiving wallet, title, currency, minimum amount and HTTPS destination. For a fiat price, optionally select an enabled provider. Configure provider credentials through LNbits.
2. Open **Advanced** to add the public description or enable remembered access. Copy the public link from the list. CSV export includes list fields only.
3. Customers pay the minimum or more by Lightning, or open the hosted checkout if enabled. A zero minimum still requires a positive amount. Paygate validates whole satoshis and fiat prices with up to two decimals.
4. After server confirmation, the customer can open the URL in a parent-confirmed tab. The URL itself can subsequently be shared. Use a protected origin for sensitive content.

The browser stores only opted-in receipt proofs through the parent bridge, scoped by path and account with a 180-day storage lifetime. Each access, including a reload, checks the original incoming payment and resource again. Treat the receipt as a bearer credential. A payment hash alone cannot unlock a destination. Changing wallets, target URLs, types or stored file headers revokes existing receipts. Changing the price alone preserves earlier purchases.

| Permission | Purpose |
| --- | --- |
| `ext.storage.read`, `ext.storage.write`, `ext.storage.transaction` | Owner-partitioned paywalls, checkout records and atomic payment claims |
| `wallet.list`, `utils.basic` | Select a receiving wallet, convert prices and independently decode Lightning amounts and hashes |
| `wallet.create_invoice_public`, `wallet.create_fiat_invoice_public` | Invoice from a persisted order's wallet and saved provider |
| `wallet.invoice_status` | Verify direction, amount, settlement and the order's payment context |
| `ui.storage.local` | Remember receipts when configured |
| `http.request` | Fetch protected content from explicitly approved origins |

## HTTP API

Use the prefix `/api/v1/ext/paygate`. Authenticated requests use an account session. The extension never needs the wallet API key.

* GET `/options` and GET or POST `/paywalls` list available options and manage the account's paywalls. PUT or PATCH a full replacement at `/paywalls/{gate_id}`, or DELETE it. Use the fields in [dev/test.mjs](dev/test.mjs). Secret header values are write-only. Omission retains them only for the same file URL.
* GET `/public/{gate_id}` returns public details without the wallet or destination. GET `/paywalls/invoice/{gate_id}` returns the minimum price. Adding a positive `amount` query requests an invoice in sats. POST an amount in the configured currency and optionally `pay_in_fiat` for hosted checkout.
* POST the returned receipt object to `/paywalls/check_invoice/{gate_id}`. The guest verifies the secret, gate, revision, owner, claim and incoming payment before granting access. The payment event can record settlement. Browser events trigger a fresh check and polling covers missed notifications. No outgoing payments are made.

## Protected files

**BLOCKED for direct browser downloads and legacy clients.** On the pinned host, [routes/api.py](https://github.com/lnbits/lnbits/blob/e3a66e8035a8708cae1614312dadfe57cd26d21e/lnbits/core/wasm_ext/routes/api.py) does not admit HEAD. [wasm_http_response](https://github.com/lnbits/lnbits/blob/e3a66e8035a8708cae1614312dadfe57cd26d21e/lnbits/core/wasm_ext/routes/response.py) rejects octet streams, Content-Disposition and the old paid_sats header. These limits apply to authenticated and public requests. The WIT HTTP client buffers bounded responses. Events, scheduled jobs and sockets cannot return an attachment to the initiating browser. The iframe has no download sandbox grant. Its parent supports CSV and print labels, and rejects ui.download_file. Reproduce with `dev/probes.py` and the browser suite. A host-owned, authenticated attachment response with bounded byte ranges, safe filenames and HEAD support would preserve the original workflow.

An extension-only client can still retrieve a paid file. Approve only the exact HTTPS file origin. Use a fixed URL or a {version} path placeholder. Keep credentials in protected header settings. Check the origin's byte-range support before offering a file. The client requests 64 KiB ranges with the receipt in each POST body, verifies lengths and writes binary bytes to stdout. Only small files may omit range support. Use immutable, versioned objects with stable content, up to 4 GiB. Never put the receipt in a URL or command argument.

```sh
node dev/download.mjs https://example.org/api/v1/ext/paygate/download/GATE_ID v1 < private-receipt.json > book.zip
```

## Verification and release

Use Rust 1.96.1, the wasm32-wasip2 target, Python 3.12 and Node 24. Prepare the pinned core with its locked Python environment, npm dependencies and Playwright Chromium. Set LNBITS_CORE_PATH, PYTHON_SOURCE (the linked Paywall revision) and LNBITS_REGISTRY_PATH (lnbits-extensions-wasm at f8fc89e69dd1ee6c6a90f42f33405ddf7cf25687) to absolute checkout paths.

```sh
npm ci --ignore-scripts
make check
make package PYTHON="$LNBITS_CORE_PATH/.venv/bin/python"
make test-integration PYTHON="$LNBITS_CORE_PATH/.venv/bin/python"
```

The last target runs the compiled ZIP on disposable databases with FakeWallet, simulated fiat and HTTPS providers, two accounts and paired Playwright screens in both themes at 1440 and 390 pixels. See [the checklist](CHECKLIST.md). The host shell constrains modal overlays and owns the footer. The new form initially selects sats and shows providers after choosing fiat. No live provider, funds or production service is exercised.

Release is on hold until these gaps are resolved. Review the archive, tests and screenshots before release. Once all gates pass, verify main CI and tag the exact passing commit v0.1.0. Actions must publish the tested ZIP and SHA256SUMS without rebuilding. Verify both anonymous downloads against the test artifacts. Register only after a numbered compatible core has been independently verified.
