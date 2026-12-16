"""Generate the SDK's typed operations from Trendyol's Markdown OpenAPI pages.

Python 3.10+, standard library only. Use --live for the public reference indexes
or --cache DIR for a reproducible offline build (all.json is an array of URLs,
and N.md is the corresponding zero-based page). Add --check for a read-only diff.
"""

import argparse
import json
import re
import unicodedata
from pathlib import Path
from textwrap import indent
from urllib.parse import quote, urlsplit
from urllib.request import urlopen

OUTPUT = Path(__file__).resolve().parents[1] / "src" / "generated.ts"
DOCS = "https://developers.trendyol.com"
REFERENCE = re.compile(r"https://developers\.trendyol\.com/(v3\.0/)?reference/[\w%-]+\.md")
JSON = "application/json"
MULTIPART = "multipart/form-data"
STRING = {"type": "string"}
NUMBER = {"type": "number"}


def download(url):
    with urlopen(quote(url, safe=":/%"), timeout=45) as response:
        return response.read().decode("utf-8-sig")


def pages(cache):
    if cache:
        urls = json.loads((cache / "all.json").read_text(encoding="utf-8-sig"))
    else:
        urls = [m.group() for version in ("", "/v3.0")
                for m in REFERENCE.finditer(download(f"{DOCS}{version}/llms.txt"))]
    # Exclude ApiStatus and prose guides. v2.0 is an English translation of
    # the domestic reference. v3.0 has its own international contracts.
    for i, url in enumerate(urls):
        match = REFERENCE.fullmatch(url)
        if match:
            text = (cache / f"{i}.md").read_text(encoding="utf-8-sig") if cache else download(url)
            block = re.search(r"^# OpenAPI definition\s+```json\s+(.*?)\s+```", text, re.M | re.S)
            if not block:
                raise ValueError(f"Missing OpenAPI definition in {url}")
            yield url, bool(match[1]), json.loads(block[1])


def resolve(doc, schema):
    if "$ref" not in schema:
        return schema
    path = schema["$ref"]
    if not path.startswith("#/components/"):
        raise ValueError(f"Unsupported reference {path}")
    value = doc
    for key in path[2:].split("/"):
        value = value[key.replace("~1", "/").replace("~0", "~")]
    return value


def array(items):
    return {"type": "array", "items": items}


def apply_guides(op, params, schemas, intl, path):
    """Documented corrections where the guides/changelog supersede OpenAPI."""
    def query(key, schema):
        if not any(p["name"] == key for p in params):
            params.append({"in": "query", "name": key, "schema": schema})

    # International guide "Regions and Store Front Codes" requires this even
    # for endpoints whose OpenAPI page omits the shared header.
    if intl and not any(p["name"].lower() == "storefrontcode" for p in params):
        params.append({"in": "header", "name": "storeFrontCode", "schema": STRING, "required": True})
    if op == "processAlternativeDeliveryDigital":
        path = path.removesuffix("-digital")  # TR alternative delivery guide, 13 Oct 2026
    if intl and op in ("getSettlements", "getOtherFinancials"):
        query("paymentOrderId", NUMBER)
        if op == "getOtherFinancials":
            values = next(p["schema"]["enum"] for p in params if p["name"] == "transactionType")
            if "CommissionInvoice" not in values:
                values.append("CommissionInvoice")  # Guide spelling alongside the OpenAPI spelling

    if op == "getQuestionFilter":
        status = next(p["schema"] for p in params if p["name"] == "status")
        if "UNANSWERED" not in status["enum"]:
            status["enum"].append("UNANSWERED")
    if op == "getClaims":
        # The guide shows UUIDs. Keep the numeric list accepted by the reference too.
        param = next(p for p in params if p["name"] == "claimIds")
        param["schema"] = {"oneOf": [STRING, array({"oneOf": [NUMBER, STRING]})]}
        param["explode"] = False

    # Get Shipment Packages, both marketplaces. Stream retains its own URL.
    if op == "getShipmentPackages":
        path = re.sub(r"/(?:v2/)?orders$", "/v2/orders", path)
        query("barcode", STRING)
        query("supplierId", NUMBER)
        if not intl:
            query("storeFrontCode", STRING)
        states = next(p["schema"]["enum"] for p in params if p["name"] == "status")
        states.extend(s for s in ("UnPacked", "Verified") if s not in states)

    # Product creation and variant updates (30 Nov 2026 announcement applies
    # to Turkey from 16 Dec. International creation guide marks origin optional).
    for name in ("CreateProductItem", "UpdateUnapprovedItem", "VariantUpdateItem",
                 "UnapprovedProduct", "ApprovedVariant"):
        item = schemas.get(name)
        if not item or op.startswith("autoft"):
            continue
        props = item["properties"]
        props.update(origin=STRING, cargoProviders=array(STRING))
        if intl:
            props["sgrPrice"] = NUMBER
        elif name.endswith("Item") and "origin" not in item["required"]:
            item["required"].append("origin")
        if name in ("VariantUpdateItem", "ApprovedVariant"):
            channels = ["CORE"] if intl else ["CORE", "LUXE"]
            props["channels"] = array({"type": "string", "enum": channels})

    if "ProductAttribute" in schemas:
        schemas["ProductAttribute"]["properties"].update(attributeValueId=NUMBER, customAttributeValue=STRING)
    if op in ("getBrands", "getBrandsByName") and not intl:
        schemas["Brand"]["properties"].update(luxe={"type": "boolean"}, LUXE={"type": "boolean"})
    if op in ("filterUnapprovedProducts", "filterApprovedProducts"):
        query("barcodes", array(STRING))
        query("origin", STRING)
    if op == "filterApprovedProducts":
        query("contentId", NUMBER)
        query("orderByDirection", {"type": "string", "enum": ["ASC", "DESC"]})
        states = next(p["schema"]["enum"] for p in params if p["name"] == "status")
        if "notOnSale" not in states:
            states.append("notOnSale")
        schemas["ApprovedVariant"]["properties"].update(
            commission=NUMBER, deliveryOption={"$ref": "#/components/schemas/VariantDeliveryOptions"})
        schemas["VariantStock"]["properties"]["quantity"] = NUMBER
        schemas["VariantPrice"]["properties"]["priceSeenByCustomer"] = NUMBER
    return path


def literal(value):
    return json.dumps(value, ensure_ascii=False)


def apply_claims_guide(shape, intl):
    claim = shape["properties"]["content"]["items"]["properties"]
    claim["channelId"] = NUMBER
    package = claim["rejectedpackageinfo"]
    # Retain the older spelling as well as the current guide's casing.
    claim["rejectedPackageInfo"] = package
    package["properties"]["packageId"] = NUMBER
    package["nullable"] = True
    if intl:
        # BoxNow, 31 July 2026. The examples use sellerOtp while the field
        # table and the changelog use sellerOtpCode. Both values are strings.
        otp = {"type": "string", "nullable": True}
        for props in (claim, package["properties"]):
            props.update(sellerDeliveryMethod={"type": "string", "enum": ["LOCKER", "WAREHOUSE"],
                                               "nullable": True},
                         sellerOtpCode=otp, sellerOtp=otp)
        claim["sellerCollectionPointDetails"] = {
            "type": "object", "nullable": True, "properties": {"collectionPointId": STRING},
        }
        order_line = claim["items"]["items"]["properties"]["orderLine"]
        order_line["properties"]["totalSgrFee"] = NUMBER


def fields(properties, required, render):
    lines = []
    for key, schema in properties.items():
        name = key if re.fullmatch(r"[a-zA-Z_]\w*", key) else literal(key)
        lines.append(f"{name}{'' if key in required else '?'}: {render(schema)};")
    return "{\n" + indent("\n".join(lines), "    ") + "\n}" if lines else "Record<string, never>"


def renderer(doc, aliases, intl):
    """Emit only referenced components. Distinguish incompatible schema names."""
    resolved = {}

    def render(s):
        if "$ref" in s:
            key = s["$ref"].split("/")[-1]
            if not re.fullmatch(r"[A-Za-z_]\w*", key):
                raise ValueError(f"Invalid type name {key}")
            if key not in resolved:
                name = ("International" if intl else "") + key
                resolved[key] = name  # recursive references
                body = render(resolve(doc, s))
                if name in aliases and aliases[name] != body:
                    raise ValueError(f"Conflicting schemas for {name}")
                aliases[name] = body
            value = resolved[key]
        elif "oneOf" in s:
            value = " | ".join(render(member) for member in s["oneOf"])
        elif "enum" in s:
            value = " | ".join(map(literal, s["enum"]))
        elif s.get("format") == "binary":
            value = "UploadFile"
        elif s.get("type") == "array":
            value = f"Array<{render(s['items'])}>"
        elif s.get("type") == "object":
            if s.get("properties"):
                value = fields(s["properties"], s.get("required", []), render)
            else:
                extras = s.get("additionalProperties")
                value = "Record<string, " + (render(extras) if isinstance(extras, dict) else "unknown") + ">"
        else:
            value = {"integer": "number", "number": "number", "string": "string", "boolean": "boolean"}[s["type"]]
        return value + (" | null" if s.get("nullable") else "")

    return render


def operation(doc, method, route, spec, params, intl, aliases):
    servers = [urlsplit(server["url"]) for server in spec.get("servers", doc["servers"])]
    paths = {s.path.rstrip("/") + route for s in servers}
    if len(paths) != 1 or any(s.hostname not in ("apigw.trendyol.com", "stageapigw.trendyol.com") for s in servers):
        raise ValueError(f"Check server URLs for {route}")
    op = unicodedata.normalize("NFKD", spec["operationId"]).encode("ascii", "ignore").decode()
    op = re.sub(r"-([a-z])", lambda m: m[1].upper(), op)
    name = "international" + op[0].upper() + op[1:] if intl else op
    if not re.fullmatch(r"[a-z][A-Za-z0-9]*", name):
        raise ValueError(f"Invalid operation name {name}")
    render = renderer(doc, aliases, intl)
    path = apply_guides(op, params, doc.get("components", {}).get("schemas", {}), intl, paths.pop())
    if set(re.findall(r"\{([^}]+)\}", path)) != {p["name"] for p in params if p["in"] == "path"}:
        raise ValueError(f"Path parameters do not match {path}")
    props, required, query, headers, csv = {}, [], [], [], []
    for p in params:
        key = p["name"]
        if p["in"] == "header":
            headers.append(key)
        elif p["in"] == "query":
            query.append(key)
            if p.get("explode") is False:
                csv.append(key)
        elif p["in"] != "path":
            raise ValueError(f"Unsupported parameter location in {name}")
        if p["in"] != "query" and key.lower() in ("sellerid", "supplierid"):
            continue
        if key in props:
            raise ValueError(f"Ambiguous parameter {key} in {name}")
        props[key] = p["schema"]
        if p.get("required") or p["in"] == "path":
            required.append(key)

    content_type = None
    if "requestBody" in spec:
        body = resolve(doc, spec["requestBody"])
        (content_type,) = body["content"]
        if content_type not in (JSON, MULTIPART):
            raise ValueError(f"Unsupported request type for {name}")
        props["body"] = body["content"][content_type]["schema"]
        if name == "internationalUpdateBoxInfo":
            # Required only for CEE (KLG), optional in the Gulf. Units are cm.
            props["body"]["properties"].update(width=NUMBER, length=NUMBER, height=NUMBER)
        if name == "internationalCreateWebhook":
            props["body"]["properties"]["countryCodes"] = array(STRING)
        if body.get("required"):
            required.append("body")
    # A required storefront header can be supplied through client settings.
    request = fields(props, [k for k in required if k.lower() != "storefrontcode"], render)
    success = {}
    for status, response in spec["responses"].items():
        if not status.startswith("2"):
            continue
        content = resolve(doc, response).get("content", {})
        if not content:
            success["empty"] = "null"
        else:
            (mime,) = content
            shape = content[mime]["schema"]
            if op in ("getClaims", "getClaimsEurope", "getClaimsGulf"):
                apply_claims_guide(shape, intl)
            if name == "internationalGetWebhooks":
                shape["items"]["properties"]["countryCodes"] = array(STRING)
            # The order and webhook guides share the current V2 payload,
            # including paymentMethod, isPacked, packedDate and BoxNow fields.
            if op == "answerQuestion":
                result = "{ answerId: number }"
            elif op == "getShipmentPackages":
                result = "PaginatedResponse<TrendyolOrder>"
            elif op == "getShipmentPackagesStream":
                result = "ShipmentPackagesStreamResponse"
            else:
                result = render(shape)
            success[{JSON: "json", "text/plain": "text"}[mime]] = result
    ((response_type, result),) = success.items()
    meta = dict(method=method.upper(), path=path, query=query, headers=headers, csv=csv,
                contentType=content_type, responseType=response_type, required=required,
                stage=all(s.hostname == "stageapigw.trendyol.com" for s in servers))
    return name, meta, request, result


def generate(cache):
    aliases, operations, contracts = {}, {}, {}
    for url, intl, doc in pages(cache):
        for route, methods in doc["paths"].items():
            for method, spec in methods.items():
                if method == "parameters":
                    continue
                if method not in ("get", "put", "post", "delete"):
                    raise ValueError(f"Unsupported method {method} in {url}")
                params = [resolve(doc, p) for p in methods.get("parameters", []) + spec.get("parameters", [])]
                name, meta, request, result = operation(doc, method, route, spec, params, intl, aliases)
                if name in operations:
                    raise ValueError(f"Duplicate operation {name}")
                operations[name] = "    " + name + ": { " + ", ".join(f"{k}: {literal(v)}" for k, v in meta.items()) + " },"
                contracts[name] = indent(f"/** @see {url} */\n{name}: {{\n" +
                    indent(f"request: {request};\nresponse: {result};", "    ") + "\n};", "    ")
    international = sum(name.startswith("international") for name in operations)
    if len(operations) - international < 92 or international < 70:
        raise ValueError("Incomplete reference catalog. Check both domestic and international indexes.")
    return "\n".join([
        "// Generated by scripts/generate-api.py. Edit the generator, then regenerate.",
        "import type { PaginatedResponse, TrendyolOrder, ShipmentPackagesStreamResponse } from './types';",
        "",
        "export interface UploadFile {",
        "    data: Uint8Array;",
        "    filename: string;",
        "    contentType: string;",
        "}", "",
        "export const operations = {", *(operations[k] for k in sorted(operations)), "} as const;", "",
        *(f"type {k} = {aliases[k]};\n" for k in sorted(aliases)),
        "export interface Contracts {", *(contracts[k] for k in sorted(contracts)), "}", "",
    ])


if __name__ == "__main__":
    parser = argparse.ArgumentParser(description=__doc__)
    source = parser.add_mutually_exclusive_group(required=True)
    source.add_argument("--cache", type=Path)
    source.add_argument("--live", action="store_true")
    parser.add_argument("--check", action="store_true")
    args = parser.parse_args()
    generated = generate(args.cache)
    if args.check:
        if OUTPUT.read_text(encoding="utf-8") != generated:
            raise SystemExit("src/generated.ts differs from the selected reference pages")
    else:
        OUTPUT.write_text(generated, encoding="utf-8", newline="\n")
