export class InvoiceExtractor {
    findMatch(rows, pattern) {
        for(const row of rows) {
            const match = row.text.trim().match(pattern);
            if(match) {
                return match;
            }
        }
        return null;
    }

    extractNumber(rows) {
         const match = this.findMatch(
        rows,
        /^factur[ăa]\s+(?:nr\.?\s*)?([A-Z0-9./-]+)$/i
    );
     const fullNumber = match ? match[1] : null;

    const parts = fullNumber
        ? fullNumber.match(/^([A-Z]+)(\d+)$/i)
        : null;

    return {
        fullNumber,
        seriesCandidate: parts ? parts[1] : null,
        numberCandidate: parts ? parts[2] : null
    };

}

extractDates(rows) {

    const issueDate = this.findMatch(
        rows,
        /data\s+emiterii\s*:\s*(\d{1,2}[./-]\d{1,2}[./-]\d{4})/i
    );

    const dueDate = this.findMatch(
        rows,
        /(?:termen|termer)\s+(?:de\s+)?plat[ăa]\s*:\s*(\d{1,2}[./-]\d{1,2}[./-]\d{4})/i
    );

    return {
        issueDateRaw: issueDate ? issueDate[1] : null,
        dueDateRaw: dueDate ? dueDate[1] : null
    };

}

extractTotal(rows) {

    const match = this.findMatch(
        rows,
        /^total\s+plat[ăa]\s*:?\s*([+-]?\d+[.,]\d{2})\s*(lei|ron|eur|usd|€)?$/i
    );

    if (!match) {
        return {
            grossAmount: null,
            currency: null
        };
    }

    const grossAmount = Number(
        match[1].replace(",", ".")
    );

    let currency = match[2]?.toUpperCase() || null;

    if (currency === "LEI") {
        currency = "RON";
    }

    if (currency === "€") {
        currency = "EUR";
    }

    return {
        grossAmount,
        currency
    };

}

extract(page) {

    const rows = page.rows;

    return {
        ...this.extractNumber(rows),
        ...this.extractDates(rows),
        ...this.extractTotal(rows)
    };

}
}