export class ProductExtractor {

    parseNumber(text) {

        if (text.trim() === "") {
            return null;
        }

        const value = Number(
            text.trim().replace(",", ".")
        );

        return Number.isFinite(value)
            ? value
            : null;

    }
    extractValues(group) {

    const anchor = group.rows.find(
        row => row.y === group.anchorY
    );

    const cells = anchor.cells.slice(-5);

    const unit = cells[0].text.trim();

    const quantity = this.parseNumber(cells[1].text);

    const unitPrice = this.parseNumber(cells[2].text);

    const netAmount = this.parseNumber(cells[3].text);

    const vatAmount = this.parseNumber(cells[4].text);

    const grossAmount =
        netAmount !== null && vatAmount !== null
            ? (
                Math.round(netAmount * 100) +
                Math.round(vatAmount * 100)
            ) / 100
            : null;

    return {
        unit,
        quantity,
        unitPrice,
        netAmount,
        vatAmount,
        grossAmount
    };

}
extractIdentity(group) {

    const anchor = group.rows.find(
        row => row.y === group.anchorY
    );

    const unitX = anchor.cells.at(-5).startX;

    const cells = group.rows.flatMap(row =>
        row.cells.filter(cell => cell.startX < unitX)
    );

    const descriptionCells = cells.filter(
    cell => !/^\d+$/.test(cell.text.trim())
);

const descriptionStartX = Math.min(
    ...descriptionCells.map(cell => cell.startX)
);

const positionCandidates = cells.filter(cell =>
    /^\d+$/.test(cell.text.trim()) &&
    cell.startX < descriptionStartX - 2
);

const positionCell = positionCandidates.length === 1
    ? positionCandidates[0]
    : null;

const position = positionCell
    ? Number(positionCell.text)
    : null;

const description = cells
    .filter(cell => cell !== positionCell)
    .map(cell => cell.text.trim())
    .join(" ");
const codeMatch = description.match(/^\(([^()]+)\)\s+/);

const codeCandidate = codeMatch
    ? codeMatch[1]
    : null;
return {
    position,
    codeCandidate,
    description
};

}

extract(group) {

    return {
        ...this.extractIdentity(group),
        ...this.extractValues(group)
    };

}

}