export class PageClassifier {

    classify(page) {

        const text = page.rows
            .map(row => row.text)
            .join("\n");

        const evidence = [];

        const hasInvoiceNumber =
            Boolean(page.invoice?.fullNumber);

        const hasFiscalReceipt =
            /\bTOTAL\s+TVA\s+BON\b/i.test(text);

        const hasFiscalNumber =
            /\bBF\s*:\s*\d+/i.test(text);

        const hasCardPayment =
            /\b(MASTERCARD|VISA)\b/i.test(text);

        const hasItems =
            Boolean(page.items?.length);

        if (hasInvoiceNumber) {
            evidence.push("Invoice number");
        }

        if (hasFiscalReceipt) {
            evidence.push("Fiscal receipt total");
        }

        if (hasFiscalNumber) {
            evidence.push("Fiscal receipt number");
        }

        if (hasCardPayment) {
            evidence.push("Card payment");
        }

        let type = "unknown";

        const hasReceiptEvidence =
            hasFiscalReceipt &&
            (hasFiscalNumber || hasCardPayment);

        if (hasInvoiceNumber && hasReceiptEvidence) {

            type = "mixed_or_ambiguous";

        } else if (hasInvoiceNumber) {

            type = "invoice";

        } else if (hasReceiptEvidence) {

            type = "payment_attachment_candidate";

        } else if (hasItems) {

            type = "invoice_continuation_candidate";

        }

        return {
            type,
            evidence
        };

    }

}