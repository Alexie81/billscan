export class TableEngine {

    isAnchor(row) {

        const values = row.cells.map(
            cell => cell.text.trim()
        );

        if (values.length < 5) {
            return false;
        }

        const amountPattern = /^[+-]?\d+[.,]\d{2}$/;

        const lastValues = values.slice(-3);

        return lastValues.every(
            value => amountPattern.test(value)
        );

    }

    analyze(page) {

    const rows = page.rows;

    const anchors = rows.filter(
        row => this.isAnchor(row)
    );

    if (anchors.length < 2) {
        return [];
    }

    const groups = [];

    for (let i = 0; i < anchors.length; i++) {

        const current = anchors[i];
        const previous = anchors[i - 1];
        const next = anchors[i + 1];

        const startY = previous
            ? (previous.y + current.y) / 2
            : current.y - (next.y - current.y) / 2;

        const endY = next
            ? (current.y + next.y) / 2
            : current.y + (current.y - previous.y) / 2;

        const productRows = rows.filter(
            row => row.y >= startY && row.y < endY
        );

        groups.push({
            anchorY: current.y,
            rows: productRows
        });

    }

    return groups;

}

}