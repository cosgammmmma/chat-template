import { createOpenAI } from "@ai-sdk/openai";
import { convertToModelMessages, streamText } from "ai";

export async function POST(req: Request) {
  const { messages, model, apiKey, baseURL } = await req.json();

  const openai = createOpenAI({
    apiKey: apiKey || process.env.OPENAI_API_KEY,
    baseURL: baseURL || process.env.OPENAI_BASE_URL,
  });

  const result = streamText({
    model: openai.chat(model ?? "gpt-4o-mini"),
    messages: await convertToModelMessages(messages),
  });

  return result.toUIMessageStreamResponse({
    onError: __DEV__ ? errorHandler : undefined,
    headers: {
      "Content-Type": "application/octet-stream",
      "Content-Encoding": "none",
    },
  });
}

function errorHandler(error: unknown) {
  if (error == null) return "unknown error";
  if (typeof error === "string") return error;
  if (error instanceof Error) return error.message;
  return JSON.stringify(error);
}
