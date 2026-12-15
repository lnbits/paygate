"""Measure HTTP response support in the actual host, without a running instance."""
import os
import sys
import tempfile
from pathlib import Path

from fastapi import HTTPException

with tempfile.TemporaryDirectory() as scratch:
    os.environ.update(
        LNBITS_DATA_FOLDER=scratch,
        LNBITS_DATABASE_URL="",
        LNBITS_BACKEND_WALLET_CLASS="FakeWallet"
    )
    sys.path.insert(0, str(Path(os.environ["LNBITS_CORE_PATH"]).resolve()))
    from lnbits.core.wasm_ext.routes.api import _WASM_EXTENSION_API_METHODS
    from lnbits.core.wasm_ext.routes.response import wasm_http_response

    assert "HEAD" not in _WASM_EXTENSION_API_METHODS
    assert wasm_http_response({"status":200,"body":{"bytes":1}}).status_code == 200
    for name,value in [
        ("Content-Type", "application/octet-stream"),
        ("Content-Disposition", "attachment; filename=demo.zip"),
        ("paid_sats", "42"),
    ]:
        try:
            wasm_http_response({"status":200,"headers":{name:value},"body":"demo"})
        except HTTPException as error:
            assert error.status_code == 500
            print(name, "rejected")
        else:
            raise AssertionError("Revisit binary download support")
