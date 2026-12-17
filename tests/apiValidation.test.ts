import { describe, it, expect } from "vitest";
import { validateGenerateParams } from "../src/utils/apiValidation";

describe("apiValidation utility", () => {
  it("accepts valid parameters for German A1 count 1", () => {
    const result = validateGenerateParams({ count: 1, language: "de", difficulty: "A1" });
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it("accepts valid parameters for English C2 count 4 with mode", () => {
    const result = validateGenerateParams({
      count: 4,
      language: "en",
      difficulty: "C2",
      mode: "story",
    });
    expect(result.valid).toBe(true);
    expect(result.error).toBeUndefined();
  });

  it("rejects non-object body", () => {
    expect(validateGenerateParams(null).valid).toBe(false);
    expect(validateGenerateParams("string").valid).toBe(false);
  });

  it("rejects count out of range or non-integer", () => {
    expect(validateGenerateParams({ count: 0, language: "de", difficulty: "B1" }).valid).toBe(false);
    expect(validateGenerateParams({ count: 11, language: "de", difficulty: "B1" }).valid).toBe(false);
    expect(validateGenerateParams({ count: 2.5, language: "de", difficulty: "B1" }).valid).toBe(false);
    expect(validateGenerateParams({ count: "3", language: "de", difficulty: "B1" }).valid).toBe(false);
  });

  it("rejects unsupported languages", () => {
    expect(validateGenerateParams({ count: 1, language: "fr", difficulty: "A1" }).valid).toBe(false);
    expect(validateGenerateParams({ count: 1, language: "", difficulty: "A1" }).valid).toBe(false);
  });

  it("rejects invalid CEFR difficulty levels", () => {
    expect(validateGenerateParams({ count: 1, language: "de", difficulty: "Z1" }).valid).toBe(false);
    expect(validateGenerateParams({ count: 1, language: "de", difficulty: "a1" }).valid).toBe(false);
  });

  it("rejects invalid generation mode when provided", () => {
    expect(validateGenerateParams({ count: 2, language: "de", difficulty: "A1", mode: "invalid" }).valid).toBe(false);
    expect(validateGenerateParams({ count: 2, language: "de", difficulty: "A1", mode: "cards" }).valid).toBe(true);
  });
});
