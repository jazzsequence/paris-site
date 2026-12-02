import { renderToStaticMarkup } from "react-dom/server";
import { describe, expect, it, vi } from "vitest";

// The queue's open state is internal to PlayerBar and the repo has no jsdom, so there is nothing to click. Starting that one
// state as open lets the panel render statically; every other hook behaves as normal.
vi.mock("react", async (importOriginal) => {
  const actual = await importOriginal<typeof import("react")>();
  return { ...actual, useState: ((init: unknown) => (init === false ? [true, () => {}] : actual.useState(init))) as typeof actual.useState };
});

import { PlayerBar, type PlayerBarProps } from "../design-system/components/PlayerBar";

const queue = [
  { id: "a", title: "Say when", subtitle: "Well Enough" },
  { id: "b", title: "Second Shift", subtitle: "Well Enough" },
  { id: "c", title: "Hidden track" },
];
const base: PlayerBarProps = { title: "Second Shift", album: "Well Enough", cover: "images/well-enough-cover.jpg", elapsed: "0:10", duration: "3:00", progress: 5, queue };
const html = (props: Partial<PlayerBarProps> = {}) => renderToStaticMarkup(<PlayerBar {...base} {...props} />);
const rows = (out: string) => out.split("<li ").slice(1);

describe("PlayerBar queue: current track label", () => {
  it("renders the open panel (guards the mock above)", () => {
    expect(html()).toContain('id="player-queue"');
  });

  it("says Now playing in words on the current row only, so colour is not the only marker", () => {
    const [a, b, c] = rows(html({ currentId: "b" }));
    expect(b).toContain("Now playing");
    expect(a).not.toContain("Now playing");
    expect(c).not.toContain("Now playing");
  });

  it("hides the label from screen readers, because aria-current already announces the row", () => {
    const out = html({ currentId: "b" });
    expect(out).toMatch(/<span aria-hidden="true"[^>]*>Now playing<\/span>/);
    expect(rows(out)[1]).toContain('aria-current="true"');
  });

  it("keeps the magenta highlight and the subtitle on the current row", () => {
    const b = rows(html({ currentId: "b" }))[1];
    expect(b).toContain("text-magenta");
    expect(b).toContain("Well Enough");
  });

  it("labels a current track that has no subtitle", () => {
    expect(rows(html({ currentId: "c" }))[2]).toContain("Now playing");
  });

  it("shows no label when nothing is current", () => {
    expect(html()).not.toContain("Now playing");
  });

  it("leaves other rows exactly as before", () => {
    expect(rows(html({ currentId: "b" }))[0]).toContain('<span class="block truncate text-xs text-muted">Well Enough</span>');
  });
});
