import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it } from "vitest";

import { LyricsBlock } from "../design-system/components/LyricsBlock";
import { langOf } from "../design-system/lang";

describe("LyricsBlock glosses", () => {
  it("shows each note beside its line, the reading then the English, each in its own language", () => {
    const html = renderToStaticMarkup(
      <LyricsBlock title="T" sections={[{ label: "Outro", lines: ["Hold on", "응."], notes: [undefined, { reading: "eung.", english: "the casual yes" }] }]} />,
    );
    expect(html).toContain('<span lang="ko" class="block min-h-8 whitespace-pre-line">응.</span>');
    expect(html).toMatch(/<span lang="ko-Latn" class="italic">eung\.<\/span> · the casual yes/);
    expect(html).toContain('<span class="block min-h-8 whitespace-pre-line">Hold on</span>');
  });

  it("marks a Japanese reading as ja-Latn", () => {
    const html = renderToStaticMarkup(<LyricsBlock title="T" sections={[{ label: "A", lines: ["いたい"], notes: [{ reading: "itai", english: "it hurts" }] }]} />);
    expect(html).toContain('<span lang="ja-Latn" class="italic">itai</span>');
  });

  it("shows the English alone when a note has no reading", () => {
    const html = renderToStaticMarkup(<LyricsBlock title="T" sections={[{ label: "A", lines: ["응"], notes: [{ reading: "", english: "yes" }] }]} />);
    expect(html).not.toContain("italic");
    expect(html).not.toContain(" · ");
    expect(html).toContain(">yes</span>");
  });

  it("leaves a song with no glosses as plain lines in the narrow column", () => {
    const html = renderToStaticMarkup(<LyricsBlock title="T" sections={[{ label: "Verse 1", lines: ["one", "two"] }]} />);
    expect(html).toContain("max-w-xl");
    expect(html).not.toContain("max-w-3xl");
    expect(html).toContain("one\ntwo");
  });

  it("widens the page only for a song that has glosses", () => {
    const html = renderToStaticMarkup(<LyricsBlock title="T" sections={[{ label: "A", lines: ["x"], notes: [{ reading: "r", english: "e" }] }]} />);
    expect(html).toContain("max-w-3xl");
  });
});

describe("langOf", () => {
  it("tells Korean and Japanese apart and leaves everything else unmarked", () => {
    expect(langOf("반말")).toBe("ko");
    expect(langOf("もういいかい")).toBe("ja");
    expect(langOf("Well Enough")).toBeUndefined();
  });
});
