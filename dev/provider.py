"""Simulate approved file and fiat providers in memory."""
import secrets
from contextlib import asynccontextmanager

import httpx


def fixture():
    from lnbits.core.services import fiat_providers, payments
    from lnbits.core.wasm_ext.client import http
    from lnbits.fiat.base import FiatInvoiceResponse, FiatPaymentStatus
    from lnbits.settings import settings

    settings.stripe_enabled = True
    handles = set()

    class TestProvider:
        async def create_invoice(self, *, amount, currency, **kwargs):
            assert currency == "USD" and amount == 1.25
            code = secrets.token_hex(16)
            handles.add(code)
            return FiatInvoiceResponse(True, code, "https://checkout.example.org/pay")

        async def get_invoice_status(self, checking_id):
            assert checking_id in handles
            return FiatPaymentStatus(paid=True)

    async def get_provider(name):
        assert name == "stripe"
        return TestProvider()

    payments.get_fiat_provider = fiat_providers.get_fiat_provider = get_provider
    auth = secrets.token_hex(20)
    requests = []

    class Files(http.SafeHttpClient):
        @asynccontextmanager
        async def stream(self, method, url, *, headers, content):
            req = httpx.Request(method, url, headers=headers, content=content)
            assert method == "GET"
            assert str(req.url) in {"https://files.example.org/book/" + v for v in ("v1", "v2", "changed")}
            version = req.url.path.split("/")[-1]
            assert req.headers["authorization"] == "Bearer " + auth
            start, end = map(int, req.headers["range"].removeprefix("bytes=").split("-"))
            assert end == start + 65535
            requests.append(start)
            if start and version != "v1":
                assert req.headers["if-match"] == '"book-1"'
            tag = '"book-2"' if start and version == "changed" else '"book-1"'
            book = bytes(range(256)) * 300 if version == "v1" else b"paid content" * 6400
            end = min(end, len(book) - 1)
            yield httpx.Response(206, content=book[start:end+1], request=req,
                headers={"Content-Type": "text/plain", "ETag": tag, "Content-Range": f"bytes {start}-{end}/{len(book)}"})

    http.SafeHttpClient = Files
    return auth, requests
