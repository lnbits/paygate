# Paygate verification

[Original Paywall](https://github.com/lnbits/paywall/tree/e7fa9435f7fc35d1e40253f029586f6e8f461ab1).

* Verify owner CRUD, wallet isolation, secret header redaction, CSV and public projections.
* Exercise fixed, variable and fiat prices. Check source, direction, wallet, version, exact millisatoshis and event replay.
* Store only private receipt credentials with consent. Recheck the entitlement after reload and reject copied payment hashes.
* Exercise protected files using a simulated HTTPS origin, scoped headers, offset validation and versioned URLs. Probe attachment, HEAD and streaming compatibility.
* Install a clean ZIP through LNbits, cycle activation and compare owner, form and customer views in light and dark on mobile and desktop.

## Evidence on pinned dev

* src/tests.rs covers amount boundaries, wallet and provider validation, privacy, invalid events, repeated settlement, SSRF input checks and range validation.
* dev/host.py and dev/test.mjs test the ZIP, manager approval, activation, schema, two accounts, duplicate checks, USD conversion, hosted settlement, caller-supplied amount, write-only headers, two exact file chunks, stale receipts and browser recovery.
* dist contains 12 pairs covering the list, creation form and public payment page. The receipt proof, QR and paid URL are excluded from retained screenshots.
* dev/probes.py and the denied bridge action document the file compatibility gap. Direct browser attachment, the old HEAD contract and full binary streaming remain blocked.
