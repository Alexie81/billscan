import { BillScan } from "./src/index.js";

const scanner = new BillScan();

const result = await scanner.scan(
    "./examples/factura.pdf"
);

console.log("Pagini:", result.pages.length);

console.log(
    JSON.stringify(result.invoice, null, 4)
);

console.log(
    "Warnings:",
    result.assemblyWarnings
);