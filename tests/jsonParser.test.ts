import { describe, it, expect } from "vitest";
import { cleanAndParseJSON } from "../src/utils/jsonParser";

describe("jsonParser utility", () => {
  it("parses plain JSON object and array", () => {
    const obj = cleanAndParseJSON('{"hello": "world"}');
    expect(obj).toEqual({ hello: "world" });

    const arr = cleanAndParseJSON('[{"id": 1}]');
    expect(arr).toEqual([{ id: 1 }]);
  });

  it("strips markdown codeblock wrappers with json identifier", () => {
    const raw = "```json\n[{\"original\": \"Guten Tag\"}]\n```";
    const result = cleanAndParseJSON(raw);
    expect(result).toEqual([{ original: "Guten Tag" }]);
  });

  it("strips markdown codeblock wrappers without language identifier", () => {
    const raw = "```\n{\"key\": \"value\"}\n```";
    const result = cleanAndParseJSON(raw);
    expect(result).toEqual({ key: "value" });
  });

  it("handles leading and trailing whitespace", () => {
    const raw = "   \n  [1, 2, 3]  \n  ";
    const result = cleanAndParseJSON(raw);
    expect(result).toEqual([1, 2, 3]);
  });

  it("throws error on invalid JSON string", () => {
    expect(() => cleanAndParseJSON("{ invalid json }")).toThrow();
  });

  it("throws error on null or non-string input", () => {
    expect(() => cleanAndParseJSON(null as any)).toThrow();
    expect(() => cleanAndParseJSON("")).toThrow();
  });
});
