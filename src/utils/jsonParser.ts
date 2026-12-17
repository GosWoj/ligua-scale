export function cleanAndParseJSON(rawText: string): any {
  if (!rawText || typeof rawText !== "string") {
    throw new Error("Invalid input: text must be a non-empty string");
  }
  let cleaned = rawText.trim();
  // Remove markdown formatting if present
  if (cleaned.startsWith("```")) {
    cleaned = cleaned.replace(/^```(?:json)?\n?/i, "").replace(/\n?```$/, "");
  }
  return JSON.parse(cleaned.trim());
}
