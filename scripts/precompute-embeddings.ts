import { config } from "dotenv";
import { resolve } from "path";

// Load .env.local
config({ path: resolve(process.cwd(), ".env.local") });

import { buildIndex } from "@/lib/rag/langchain-retriever";

async function main() {
  console.log("Pre-computing embeddings for Vercel deployment...");
  try {
    const chunks = await buildIndex();
    console.log(`✅ Successfully indexed ${chunks.length} chunks`);
    console.log(`Cache saved to .rag-cache/langchain-index.json`);
  } catch (error) {
    console.error("❌ Failed to pre-compute embeddings:", error);
    process.exit(1);
  }
}

main();