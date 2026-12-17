export function calculateMatchScore(spoken: string, original: string): number {
  if (!spoken || !original) return 0;
  const clean = (s: string) =>
    s
      .toLowerCase()
      .replace(/[.,\/#!$%\^&\*;:{}=\-_`~()?]/g, "")
      .replace(/\s+/g, " ")
      .trim();

  const spokenWords = clean(spoken).split(" ").filter(Boolean);
  const originalWords = clean(original).split(" ").filter(Boolean);

  if (originalWords.length === 0) return 0;

  let matches = 0;
  originalWords.forEach((word) => {
    if (spokenWords.includes(word)) {
      matches++;
    }
  });

  return Math.round((matches / originalWords.length) * 100);
}
