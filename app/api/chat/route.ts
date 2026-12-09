import { NextRequest, NextResponse } from "next/server";
import { answerLegalQuestion } from "@/lib/rag/legal-graph";

type ChatRequestBody = {
  message?: string;
};

type ChatResponseBody = {
  message: string;
  sources?: string[];
};

type ErrorResponseBody = {
  error: string;
};

// Wrapper to ensure we ALWAYS return JSON, never HTML
function jsonResponse(data: ChatResponseBody | ErrorResponseBody, status = 200): NextResponse<ChatResponseBody | ErrorResponseBody> {
  return NextResponse.json(data, {
    status,
    headers: { "Content-Type": "application/json" },
  });
}

export async function POST(
  request: NextRequest,
): Promise<NextResponse<ChatResponseBody | ErrorResponseBody>> {
  // Ensure we always return JSON
  const acceptHeader = request.headers.get("accept") ?? "";
  const wantsJson = acceptHeader.includes("application/json");

  let body: ChatRequestBody;

  try {
    body = (await request.json()) as ChatRequestBody;
  } catch {
    return jsonResponse({ error: "Invalid JSON body" }, 400);
  }

  const message = body.message?.trim();

  if (!message) {
    return jsonResponse({ error: "Message is required" }, 400);
  }

  try {
    const { answer, sources } = await answerLegalQuestion(message);
    return jsonResponse({ message: answer, sources });
  } catch (error) {
    console.error("Chat API error:", error);

    // Handle known errors
    if (error instanceof Error) {
      if (error.message === "GEMINI_API_KEY is not configured") {
        return jsonResponse(
          { error: "Gemini API key is not configured on the server" },
          503,
        );
      }

      if (error.message === "No supported legal PDF files found in the knowledge folder") {
        return jsonResponse(
          {
            error:
              "No supported legal PDFs were found. Add Property, Consumer, or Employment law PDFs to the knowledge folder.",
          },
          503,
        );
      }

      // Check for quota exceeded (429) - Google AI returns this in various ways
      if (
        error.message.includes("429") ||
        error.message.includes("quota") ||
        error.message.includes("rate limit")
      ) {
        return jsonResponse(
          {
            error:
              "Gemini quota exceeded. Wait a moment and try again, or set GEMINI_MODEL=gemini-2.5-flash in environment variables.",
          },
          429,
        );
      }
    }

    // Generic error - ALWAYS return JSON
    return jsonResponse(
      { error: "Failed to process chat request. Please try again." },
      500,
    );
  }
}