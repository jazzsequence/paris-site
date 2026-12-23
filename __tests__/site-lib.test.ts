import { afterEach, describe, expect, it, vi } from "vitest";

import { listAudioKeys } from "../lib/site/audio";
import { albums, audioFile, audioKey, getCatalog } from "../lib/site/catalog";
import { getLyric, getLyrics, parseLyric } from "../lib/site/lyrics";
import { dateParts, getShow, longDate, shows } from "../lib/site/tour";

describe("lyrics", () => {
  it("parses frontmatter and labelled sections", () => {
    const l = parseLyric("x", '---\ntitle: "X"\nalbum: a\ntrack: 3\n---\n\n### Verse 1\nline one\nline two\n\n### Chorus\nhey\n');
    expect(l).toMatchObject({ title: "X", album: "a", track: 3 });
    expect(l.sections.map((s) => s.label)).toEqual(["Verse 1", "Chorus"]);
    expect(l.sections[0].lines).toEqual(["line one", "line two"]);
  });

  it("keeps repeated labels as separate sections", () => {
    const l = parseLyric("x", "### Chorus\na\n\n### Chorus\nb\n");
    expect(l.sections).toHaveLength(2);
  });

  it("takes a {reading | English} gloss off the line and keeps it beside it", () => {
    const l = parseLyric("x", "### Outro\nHold on\n응. {eung. | the casual yes}\nlet go\n");
    expect(l.sections[0].lines).toEqual(["Hold on", "응.", "let go"]);
    expect(l.sections[0].notes).toEqual([undefined, { reading: "eung.", english: "the casual yes" }, undefined]);
  });

  it("has no notes at all on a section with no gloss", () => {
    const l = parseLyric("x", "### Verse 1\nplain\nlines {not a gloss}\n");
    expect(l.sections[0]).toEqual({ label: "Verse 1", lines: ["plain", "lines {not a gloss}"] });
  });

  it("allows a gloss with an empty reading", () => {
    const l = parseLyric("x", "### A\n응 { | yes}\n");
    expect(l.sections[0].notes).toEqual([{ reading: "", english: "yes" }]);
  });

  it("keeps notes the same length as lines wherever the glosses fall", () => {
    const l = parseLyric(
      "x",
      ["### Glossed", "first {a | one}", "plain", "middle {b | two}", "", "last {c | three}", "", "### None", "plain", "", "plain", "", ""].join("\n"),
    );
    const [glossed, none] = l.sections;
    expect(glossed.lines).toEqual(["first", "plain", "middle", "", "last"]);
    expect(glossed.notes).toEqual([{ reading: "a", english: "one" }, undefined, { reading: "b", english: "two" }, undefined, { reading: "c", english: "three" }]);
    expect(none.lines).toEqual(["plain", "", "plain"]);
    expect(none).not.toHaveProperty("notes");
  });

  it("rejects unsafe slugs", async () => {
    expect(await getLyric("../package")).toBeUndefined();
    expect(await getLyric("does-not-exist")).toBeUndefined();
  });

  it("parses the Korean lyrics with their labelled sections", async () => {
    const l = await getLyric("banmal");
    expect(l).toMatchObject({ title: "반말", album: "unreleased", track: 4 });
    expect(l?.sections.map((x) => x.label)).toEqual([
      "Verse 1 (formal speech)", "Pre-Chorus", "Chorus", "Verse 2", "Pre-Chorus", "Chorus (repeat)", "Bridge (sung, still formal)",
      "Final Chorus (casual speech, key up)", "Outro (a cappella)",
    ]);
    // Every sung line carries its reading and English, and none of the gloss text leaks into the lines themselves.
    for (const s of l?.sections ?? []) {
      expect(s.lines.join("")).not.toMatch(/[{}|]/);
      if (s.lines.length) expect(s.notes).toHaveLength(s.lines.length);
      for (const n of s.notes ?? []) expect(n?.reading && n.english).toBeTruthy();
    }
    expect(l?.sections.at(-1)).toEqual({ label: "Outro (a cappella)", lines: ["응."], notes: [{ reading: "eung.", english: "eung." }] });
  });

  it("loads every seeded lyric", async () => {
    const all = await getLyrics();
    expect(all.length).toBeGreaterThanOrEqual(26);
    expect(all.every((l) => l.sections.length > 0)).toBe(true);
  });
});

describe("catalog", () => {
  it("names audio files <NN>-<slug>.m4a", () => {
    const t = { number: 3, slug: "dont-ask-what-i-am", title: "x" };
    expect(audioFile(t)).toBe("03-dont-ask-what-i-am.m4a");
    expect(audioKey("well-enough", t)).toBe("well-enough/03-dont-ask-what-i-am.m4a");
  });

  it("has a lyric for every track that claims one", async () => {
    const catalog = await getCatalog();
    const lyrics = new Set((await getLyrics()).map((l) => l.slug));
    for (const a of catalog) for (const t of a.tracks) expect(t.hasLyrics).toBe(lyrics.has(t.slug));
  });

  it("has exactly one featured album, and unreleased material has no year", () => {
    expect(albums.filter((a) => a.featured)).toHaveLength(1);
    expect(albums.find((a) => a.slug === "unreleased")?.year).toBeUndefined();
  });
});

describe("audio bucket listing", () => {
  afterEach(() => vi.unstubAllEnvs());

  it("treats every track as unavailable when credentials are missing", async () => {
    vi.stubEnv("R2_ACCOUNT_ID", "");
    expect((await listAudioKeys()).size).toBe(0);
  });
});

describe("tour", () => {
  it("is sorted by date and has unique ids", () => {
    expect(shows.map((s) => s.date)).toEqual([...shows.map((s) => s.date)].sort());
    expect(new Set(shows.map((s) => s.id)).size).toBe(shows.length);
  });

  it("formats dates without timezone drift", () => {
    expect(dateParts("1997-10-07")).toEqual({ month: "OCT", day: "7", year: 1997 });
    expect(longDate("1997-10-07")).toBe("Tuesday, October 7, 1997");
  });

  it("opens at Roderick's Chamber, then the Paramount in Oakland the following week", () => {
    expect(shows[0].venue).toBe("Roderick's Chamber");
    expect(shows[1].venue).toBe("Paramount Theatre");
    expect(getShow(shows[1].id)?.city).toBe("Oakland, CA");
  });
});
