export class LayoutEngine {

    analyze(page) {

        const tolerance = 3;

        const fragments = page.fragments
            .filter(fragment => fragment.text.trim() !== "")
            .sort((a, b) => a.y - b.y);

        const rows = [];

        for (const fragment of fragments) {

            const lastRow = rows.at(-1);

            if (
                lastRow &&
                Math.abs(lastRow.y - fragment.y) <= tolerance
            ) {

                lastRow.fragments.push(fragment);

            } else {

                rows.push({
                    y: fragment.y,
                    fragments: [fragment]
                });

            }

        }

        for (const row of rows) {

            row.fragments.sort((a, b) => a.x - b.x);

            row.text = row.fragments
                .map(fragment => fragment.text)
                .join(" ");

            row.cells = this.splitRow(row);

        }

        return {
            ...page,
            rows
        };

    }

    splitRow(row) {

    const gapThreshold = 12;
    const cells = [];

    for (const fragment of row.fragments) {

        const lastCell = cells.at(-1);

        if (
            lastCell &&
            fragment.x - lastCell.endX <= gapThreshold
        ) {

            lastCell.text += " " + fragment.text;

            lastCell.endX = Math.max(
                lastCell.endX,
                fragment.x + fragment.width
            );

            lastCell.fragments.push(fragment);

        } else {

            cells.push({
                text: fragment.text,
                startX: fragment.x,
                endX: fragment.x + fragment.width,
                fragments: [fragment]
            });

        }

    }

    return cells;

}

}