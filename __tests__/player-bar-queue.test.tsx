import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

import { PlayerBar, type PlayerBarProps } from "../design-system/components/PlayerBar";

// The queue panel's open state is internal (`useState(false)`) and the repo has no jsdom to click the toggle, so the
// mock starts that one boolean state as open. Everything else about the hook is left alone, so the render is the real one.
vi.mock("react", async () => {
  const actual = await vi.importActual<typeof import("react")>("react");
  return {
    ...actual,
    useState: ((initial: unknown) => {
      const state = actual.useState(initial);
      return initial === false ? [true, state[1]] : state;
    }) as typeof actual.useState,
  };
});

const queue = [
  { id: "a", title: "Say when", subtitle: "Well Enough" },
  { id: "b", title: "Second Shift", subtitle: "Well Enough" },
  { id: "c", title: "Untitled" },
];
const base: PlayerBarProps = { title: "Second Shift", album: "Well Enough", cover: "images/well-enough-cover.jpg", elapsed: "0:10", duration: "3:00", progress: 5, queue, currentId: "b" };
const html = (props: Partial<PlayerBarProps> = {}) => renderToStaticMarkup(<PlayerBar {...base} {...props} />);

describe("PlayerBar queue, current track", () => {
  it("renders the open panel (so the assertions below are about the real queue)", () => {
    expect(html()).toContain('id="player-queue"');
  });

  it("says Now playing in words on the current row only, so colour is not the only marker", () => {
    expect(html().match(/Now playing/g)).toHaveLength(1);
    expect(html({ currentId: undefined })).not.toContain("Now playing");
  });

  it("hides the label from screen readers, because aria-current already announces the row", () => {
    expect(html()).toMatch(/<span[^>]*aria-hidden="true"[^>]*>Now playing<\/span>/);
    expect(html().match(/aria-current="true"/g)).toHaveLength(1);
  });

  it("puts the label on its own line above the title, so it never reads as part of the album name", () => {
    const row = html().split("<li ").find((li) => li.includes("Now playing")) ?? "";
    expect(row).toContain("text-magenta");
    // Its own block element, before the title, and not in the same element as the album.
    expect(row).toMatch(/<span aria-hidden="true" class="block [^"]*">Now playing<\/span><span[^>]*>Second Shift<\/span>/);
    expect(row).toContain('<span class="block truncate text-xs text-muted">Well Enough</span>');
    expect(row).not.toMatch(/Now playing<\/span><span[^>]*>Well Enough/);
  });

  it("is a small muted caption, not styled like the song title", () => {
    const row = html().split("<li ").find((li) => li.includes("Now playing")) ?? "";
    const label = row.match(/<span aria-hidden="true" class="([^"]*)">Now playing/)?.[1] ?? "";
    const title = row.match(/<span[^>]*class="([^"]*)">Second Shift/)?.[1] ?? "";
    // The title is text-sm and semibold; the label must be smaller, regular weight, and not set in the title's emphasis.
    expect(title).toContain("text-sm");
    expect(title).toContain("font-semibold");
    expect(label).toContain("text-[0.65rem]");
    expect(label).not.toMatch(/text-sm|text-base|font-(semibold|bold|medium)|text-magenta/);
    expect(label).toContain("text-muted");
  });

  it("works for a current track with no subtitle", () => {
    expect(html({ currentId: "c" })).toContain("Now playing");
  });

  it("leaves the other rows as they were", () => {
    const rows = html().split("<li ").slice(1);
    const others = rows.filter((li) => !li.includes("Now playing"));
    expect(others).toHaveLength(2);
    expect(others[0]).toContain('<span class="block truncate text-xs text-muted">Well Enough</span>');
    expect(others[0]).toContain("text-text");
    // Apart from the label, the current row is built the same as the others.
    const current = rows.find((li) => li.includes("Now playing")) ?? "";
    expect(current.replace(/<span aria-hidden="true"[^>]*>Now playing<\/span>/, "").replace("text-magenta", "text-text").replace(' aria-current="true"', "").replace(/>\d\d</, ">xx<")).toBe(
      others[0].replace(/>\d\d</, ">xx<").replace("Say when", "Second Shift"),
    );
  });
});
