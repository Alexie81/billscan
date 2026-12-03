
export class DocumentAssembler {

    pick(values, field, warnings) {

        const available = values.filter(
            value => value !== null &&
                     value !== undefined
        );

        const unique = [...new Map(
            available.map(value => [
                JSON.stringify(value),
                value
            ])
        ).values()];

        if (unique.length > 1) {

            warnings.push(
                `Conflicting values for ${field}.`
            );

            return null;

        }

        return unique[0] ?? null;

    }

    assemble(pages) {

    const warnings = [];

    if (pages.length === 0) {

        return {
            invoice: null,
            warnings: ["No structured pages found."]
        };

    }

    const invoiceNumbers = new Set(
        pages
            .map(page => page.invoice?.fullNumber)
            .filter(Boolean)
    );

    if (invoiceNumbers.size > 1) {

        return {
            invoice: null,
            warnings: [
                "Multiple invoice numbers detected."
            ]
        };

    }

    const getValue = key => this.pick(
        pages.map(page => page.invoice?.[key]),
        key,
        warnings
    );

    const items = pages.flatMap(page =>
        (page.items ?? []).map(item => ({
            ...item,
            sourcePage: page.pageNumber
        }))
    );

    const invoice = {

        metadata: {
            fullNumber: getValue("fullNumber"),
            seriesCandidate: getValue("seriesCandidate"),
            numberCandidate: getValue("numberCandidate"),
            issueDateRaw: getValue("issueDateRaw"),
            dueDateRaw: getValue("dueDateRaw")
        },

        supplier: this.pick(
            pages.map(page => page.parties?.supplier),
            "supplier",
            warnings
        ),

        customer: this.pick(
            pages.map(page => page.parties?.customer),
            "customer",
            warnings
        ),

        items,

        totals: {
            currency: getValue("currency"),
            netAmount: getValue("netAmount"),
            vatAmount: getValue("vatAmount"),
            grossAmount: getValue("grossAmount")
        }

    };

    for (const page of pages) {

        if (!page.items?.length) {

            warnings.push(
                `No items detected on page ${page.pageNumber}.`
            );

        }

    }

    return {
        invoice,
        warnings
    };

}

}
