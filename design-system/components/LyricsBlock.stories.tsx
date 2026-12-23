import type { Meta, StoryObj } from "@storybook/nextjs-vite";

import { LyricsBlock } from "./LyricsBlock";

const meta = { title: "Components/LyricsBlock", component: LyricsBlock } satisfies Meta<typeof LyricsBlock>;
export default meta;
export const Default: StoryObj<typeof meta> = {
  args: {
    title: "Consent of the Quiet",
    album: "Well Enough",
    sections: [
      { label: "Pre-Chorus", lines: ["Don’t scream", "They love you better when you don’t scream"] },
      { label: "Chorus", lines: ["You didn’t rule us", "We let you", "You didn’t own us", "We bent"] },
    ],
  },
};

const glossed: StoryObj<typeof meta>["args"] = {
  title: "반말",
  album: "Unreleased",
  sections: [
    {
      label: "Chorus",
      lines: ["네, 라고 했어요", "가장 높은 말로요", "제 대답은 언제나 존댓말이었어요", "응, 이라고는", "한 번도 못 했어요"],
      notes: [
        { reading: "ne, rago haesseoyo", english: "I said ne, the formal yes" },
        { reading: "gajang nopeun malloyo", english: "in the highest speech" },
        { reading: "je daedabeun eonjena jondaenmarieosseoyo", english: "my answer was always jondaetmal" },
        { reading: "eung, iragoneun", english: "eung, the casual yes," },
        { reading: "han beondo mot haesseoyo", english: "I never once got to say" },
      ],
    },
    {
      label: "Outro (a cappella)",
      lines: ["응."],
      notes: [{ reading: "eung.", english: "eung." }],
    },
  ],
};

/** A song with glossed lines: the romanized reading (italic) and the English sit in a quiet column beside each line, or under it on a phone. */
export const WithTranslations: StoryObj<typeof meta> = { args: glossed };

/** The glossed story on its own, for the sized frames below. */
export const TranslationsFrame: StoryObj<typeof meta> = { tags: ["!dev", "!autodocs"], args: glossed, parameters: { layout: "padded" } };

/**
 * Each story embeds the plain glossed story in an iframe of the stated size, because the toolbar viewport only applies in the
 * Storybook manager and the two-column layout switches on a real viewport width (md).
 */
const translationsAt = (width: number, height: number): StoryObj => ({
  parameters: { layout: "padded" },
  render: () => (
    <div style={{ overflow: "auto" }}>
      <p style={{ margin: "0 0 8px", font: "12px monospace", color: "#8d8aa6" }}>{width} x {height}</p>
      <iframe title={`Lyrics with translations at ${width} x ${height}`} src="iframe.html?id=components-lyricsblock--translations-frame&viewMode=story" width={width} height={height} style={{ border: 0, outline: "1px solid #2a2840", display: "block" }} />
    </div>
  ),
});
export const TranslationsPhone: StoryObj = translationsAt(390, 844);
export const TranslationsTablet: StoryObj = translationsAt(768, 1024);
export const TranslationsLaptop: StoryObj = translationsAt(1280, 800);
