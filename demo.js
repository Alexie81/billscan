import { BillScan } from "./src/index.js";

const scanner = new BillScan();

const result = await scanner.scan(
    "./examples/factura.pdf"
);

const page = result.pages[1];

console.table(
    result.pages.map(page => ({
        page: page.pageNumber,
        type: page.classification.type,
        evidence: page.classification.evidence.join(", ")
    }))
);