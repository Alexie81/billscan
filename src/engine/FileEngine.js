import { readFile } from "node:fs/promises";
import { extname } from "node:path";
import { PdfReader } from "./readers/PdfReader.js";

export class FileEngine {

    async read(filePath) {

        const extension = extname(filePath).toLowerCase();

        switch (extension) {

            case ".txt":
                return {
                    rawText: await readFile(filePath, "utf8"),
                    pages: []
                };
            case ".pdf":
                return await new PdfReader().read(filePath);
            default:
                throw new Error("Unsupported file format.");

        }

    }

}