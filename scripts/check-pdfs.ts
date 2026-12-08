import fs from "fs/promises";
import path from "path";
import { PDFParse } from "pdf-parse";
import { pathToFileURL } from "url";

const PDF_WORKER_PATH = path.join(
  process.cwd(),
  "node_modules",
  "pdfjs-dist",
  "legacy",
  "build",
  "pdf.worker.mjs",
);

const KNOWLEDGE_DIR = path.join(process.cwd(), "knowledge");

PDFParse.setWorker(pathToFileURL(PDF_WORKER_PATH).href);

async function extractFirstPages(fileName: string): Promise<string> {
  const filePath = path.join(KNOWLEDGE_DIR, fileName);
  const buffer = await fs.readFile(filePath);

  const parser = new PDFParse({ data: buffer });
  try {
    const parsed = await parser.getText();
    // Return first 3000 chars to see title/TOC
    return parsed.text.substring(0, 3000);
  } finally {
    await parser.destroy();
  }
}

async function main() {
  const files = await fs.readdir(KNOWLEDGE_DIR);
  const pdfFiles = files.filter(f => f.toLowerCase().endsWith(".pdf")).sort();

  for (const file of pdfFiles) {
    console.log("\n" + "=".repeat(80));
    console.log(`FILE: ${file}`);
    console.log("=".repeat(80));
    const text = await extractFirstPages(file);
    console.log(text);
  }
}

main().catch(console.error);