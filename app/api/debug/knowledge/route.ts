import { NextResponse } from "next/server";
import { getKnowledgeDebugSummary } from "@/lib/rag/langchain-documents";

type KnowledgeDebugResponse = {
  knowledgeDir: string;
  matchedFiles: Array<{
    fileName: string;
    domain: string;
  }>;
  chunkCount: number;
};

type ErrorResponse = {
  error: string;
};

function jsonResponse(data: KnowledgeDebugResponse | ErrorResponse, status = 200): NextResponse<KnowledgeDebugResponse | ErrorResponse> {
  return NextResponse.json(data, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function GET(): Promise<
  NextResponse<KnowledgeDebugResponse | ErrorResponse>
> {
  try {
    const summary = await getKnowledgeDebugSummary();
    return jsonResponse(summary);
  } catch (error) {
    console.error("Knowledge debug API error:", error);
    return jsonResponse({ error: "Failed to inspect knowledge documents" }, 500);
  }
}