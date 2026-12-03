export class PartyExtractor {

    extract(page) {

        const rows = page.rows;

        const header = rows.find(row =>
            row.cells.some(cell =>
                cell.text.trim().toLowerCase() === "furnizor"
            ) &&
            row.cells.some(cell =>
                cell.text.trim().toLowerCase() === "client"
            )
        );

        if (!header) {
            return null;
        }

        const supplierHeader = header.cells.find(
    cell => cell.text.trim().toLowerCase() === "furnizor"
);

const customerHeader = header.cells.find(
    cell => cell.text.trim().toLowerCase() === "client"
);

const boundaryX =
    (supplierHeader.startX + customerHeader.startX) / 2;
const tableHeader = rows.find(row =>
    row.y > header.y &&
    row.cells.some(cell =>
        /^(pre[tțţ]\s+unitar|denumirea produselor)\b/i
            .test(cell.text.trim())
    )
);

if (!tableHeader) {
    return null;
}

const supplierLines = [];
const customerLines = [];

const supplierIsLeft =
    supplierHeader.startX < customerHeader.startX;

for (const row of rows) {

    if (row.y <= header.y || row.y >= tableHeader.y) {
        continue;
    }

    for (const cell of row.cells) {

        const isLeft = cell.startX < boundaryX;

        if (isLeft === supplierIsLeft) {

            supplierLines.push(cell.text);

        } else {

            customerLines.push(cell.text);

        }

    }

}

return {
    boundaryX,
    startY: header.y,
    endY: tableHeader.y,

    supplierLines,
    customerLines,

    supplier: this.parseParty(supplierLines),
    customer: this.parseParty(customerLines)
};


    }
    


    parseParty(lines) {
        const party = {
            name: lines[0]?.trim() || null,
            taxId: null,
            registrationNumber: null,
            address: null,
            bankAccounts: [],
            email: null,
            contact: null,
            unknownLines: []
        };

        const fields = [
    {
        key: "taxId",
        pattern: /^(CUI|CIF)\s*:\s*(.*)$/i
    },
    {
        key: "registrationNumber",
        pattern: /^Reg\.?\s*(com|corn)\.?\s*:\s*(.*)$/i
    },
    {
        key: "address",
        pattern: /^(Adresa|Adresă)\s*:\s*(.*)$/i
    },
    {
        key: "iban",
        pattern: /^(IBAN)\s*:\s*(.*)$/i
    },
    {
        key: "bank",
        pattern: /^(Banca|Bancă)\s*:\s*(.*)$/i
    },
    {
        key: "email",
        pattern: /^(Email|E-mail)\s*:\s*(.*)$/i
    },
    {
        key: "contact",
        pattern: /^(Persoana de contact|Persoană de contact)\s*:\s*(.*)$/i
    }
];

let previousField = null;

for (const rawLine of lines.slice(1)) {

    const line = rawLine.trim();

    if (!line) {
        continue;
    }

    const field = fields.find(
        field => field.pattern.test(line)
    );

    if (field) {

        const value = line.match(field.pattern)[2].trim();

        if (field.key === "iban") {

            party.bankAccounts.push({
                iban: value,
                bank: null
            });

        } else if (field.key === "bank") {

            const account = party.bankAccounts.at(-1);

            if (account && previousField === "iban") {
                account.bank = value;
            } else {
                party.bankAccounts.push({
                    iban: null,
                    bank: value
                });
            }

        } else {

            party[field.key] = value || null;

        }

        previousField = field.key;

    } else if (
        previousField === "address" &&
        (
            /^(Judet|Județ|Jud\.)\s*:/i.test(line) ||
            !/^[\p{L}][\p{L} ._-]{0,40}:/u.test(line)
        )
    ) {

        party.address = [party.address, line]
            .filter(Boolean)
            .join(" ");

    } else {

        party.unknownLines.push(line);
        previousField = null;

    }

}

        return party;
    };

    

}