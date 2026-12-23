/**
 * Marks text in another language so screen readers pronounce it correctly (WCAG 3.1.2).
 * Hangul is Korean and kana is Japanese; returns undefined for everything else so no attribute is rendered.
 */
export const langOf = (text: string): "ko" | "ja" | undefined =>
  /[ᄀ-ᇿ㄰-㆏가-힯]/.test(text) ? "ko" : /[぀-ヿ]/.test(text) ? "ja" : undefined;
