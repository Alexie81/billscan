import { readFile } from "node:fs/promises";
import { getDocument } from "pdfjs-dist/legacy/build/pdf.mjs";
import { fileURLToPath } from "node:url";

export class PdfReader {

    async read(filePath) {

        const buffer = await readFile(filePath);
        const data = new Uint8Array(buffer);
        const standardFontDataUrl = fileURLToPath(
            new URL(
                "../../standard_fonts/",
                import.meta.resolve("pdfjs-dist/legacy/build/pdf.mjs")
            )
        ).replace(/\\/g, "/");

        const task = getDocument({
            data,
            standardFontDataUrl
        });

        try {

            const pdf = await task.promise;

            let rawText = "";
            const pages = [];

            for (let i = 1; i <= pdf.numPages; i++) {

                const page = await pdf.getPage(i);
                const content = await page.getTextContent();
                const viewport = page.getViewport({ scale: 1 });

                const fragments = [];

                for (const item of content.items) {

                    if (typeof item.str !== "string") {
                        continue;
                    }

                    const [x, y] = viewport.convertToViewportPoint(
                        item.transform[4],
                        item.transform[5]
                    );

                    fragments.push({
                        text: item.str,
                        x: x,
                        y: y,
                        width: item.width,
                        height: item.height,
                        hasEOL: item.hasEOL
                    });

                }

                pages.push({
                    pageNumber: i,
                    width: viewport.width,
                    height: viewport.height,
                    fragments: fragments
                });

                rawText += fragments
                    .map(fragment => fragment.text)
                    .join(" ") + "\n";

                page.cleanup();

            }

            return {
                rawText,
                pages
            };

        } finally {
            await task.destroy();
        }

    }

}