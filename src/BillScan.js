import { FileEngine } from "./engine/FileEngine.js";
import { LayoutEngine } from "./engine/LayoutEngine.js";
import { TableEngine } from "./engine/TableEngine.js";
import { ProductExtractor } from "./engine/ProductExtractor.js";
import { PartyExtractor } from "./engine/PartyExtractor.js";
import { InvoiceExtractor } from "./engine/InvoiceExtractor.js";
import { DocumentAssembler } from "./engine/DocumentAssembler.js";
import { PageClassifier } from "./engine/PageClassifier.js";

export class BillScan {

    constructor() {
        this.name = "BillScan";
        this.fileEngine = new FileEngine();
        this.layoutEngine = new LayoutEngine();
        this.tableEngine = new TableEngine();
        this.productExtractor = new ProductExtractor();
        this.partyExtractor = new PartyExtractor();
        this.invoiceExtractor = new InvoiceExtractor();
        this.documentAssembler = new DocumentAssembler();
        this.pageClassifier = new PageClassifier();
    }

    async scan(filePath) {

        const document = await this.fileEngine.read(filePath);

        document.pages = document.pages.map(page => {

            const layout = this.layoutEngine.analyze(page);

            layout.productGroups = this.tableEngine.analyze(layout);
            layout.items = layout.productGroups.map(
                group => this.productExtractor.extract(group)
            );

            layout.parties = this.partyExtractor.extract(layout);
            layout.invoice = this.invoiceExtractor.extract(layout);
            layout.classification = this.pageClassifier.classify(layout);

            return layout;

        });

        const assembled = this.documentAssembler.assemble(
    document.pages
);

document.invoice = assembled.invoice;

document.assemblyWarnings = assembled.warnings;

return document;

        return document;

    }


}