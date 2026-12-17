export interface ValidationResult {
  valid: boolean;
  error?: string;
}

export function validateGenerateParams(body: any): ValidationResult {
  if (!body || typeof body !== "object") {
    return { valid: false, error: "Invalid body parameter." };
  }
  const { count, language, difficulty, mode } = body;

  if (
    count === undefined ||
    count === null ||
    typeof count !== "number" ||
    !Number.isInteger(count) ||
    count < 1 ||
    count > 10
  ) {
    return { valid: false, error: "Invalid count parameter. Must be between 1 and 10." };
  }
  if (language !== "de" && language !== "en") {
    return { valid: false, error: "Invalid language. Must be 'de' (German) or 'en' (English)." };
  }
  const validDifficulties = ["A1", "A2", "B1", "B2", "C1", "C2"];
  if (!validDifficulties.includes(difficulty)) {
    return { valid: false, error: `Invalid difficulty. Must be one of: ${validDifficulties.join(", ")}` };
  }
  if (mode !== undefined && mode !== "cards" && mode !== "story") {
    return { valid: false, error: "Invalid mode. Must be 'cards' or 'story'." };
  }

  return { valid: true };
}
