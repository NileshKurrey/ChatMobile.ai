import { google } from "@ai-sdk/google";

/** Default Google Gemini model used for all chat completions. */
export const DEFAULT_CHAT_MODEL = "gemini-3.6-flash";

/**
 * Returns the Google language model instance for chat completions via Vercel AI SDK.
 *
 * @param modelId - Optional model identifier or alias.
 */
export function getChatModel(modelId?: string | null) {
  const isGeminiModel =
    typeof modelId === "string" &&
    modelId.trim().toLowerCase().startsWith("gemini-") &&
    !modelId.includes(" ");

  const resolvedModel = isGeminiModel ? modelId!.trim() : DEFAULT_CHAT_MODEL;

  console.log(`[features/ai/utils/model.ts] Resolving Google model -> requested: "${modelId}", using: "${resolvedModel}"`);
  return google(resolvedModel);
}


