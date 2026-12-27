// Gapic: one run of sync and release.

import { box, boxWidth, INK, line, loop, SOURCE, step, svg, text, zone, type Hue } from "./kit/diagram.ts";

const parts: [string, string][] = [
  ["Scheduler / you", ""],
  ["sync.yml", ""],
  ["Upstream", "submodules"],
  ["release-*.yml", ""],
  ["Releases +", "Homebrew"],
];
// [from, to, label, dashed]; from === to is something a participant does itself
const msgs: [number, number, string, boolean?][] = [
  [0, 1, "trigger (once a week / manual)"],
  [1, 2, "git submodule update --remote"],
  [1, 1, "detect-versions.sh vs .released-versions.json"],
  [1, 1, "commit bump, push go-v* / ts-v* / py-v* / rs-v* (RELEASE_PAT)"],
  [1, 3, "tag push triggers matching workflow", true],
  [3, 3, "build plugin for all platforms"],
  [3, 4, "upload binaries + publish formula/cask"],
  [1, 0, "no-op", true],
];

const PITCH = 270;
const GAP = 56;
const LEFT = 56;
const bw = Math.max(...parts.map(([name, note]) => boxWidth(name, note)));
const width = LEFT + (parts.length - 1) * PITCH + bw + 20;
const cx = (i: number) => LEFT + i * PITCH + bw / 2;
const alts: [number, number, string][] = [[3,6,"alt a generator's version changed"],[7,7,"else nothing changed"]];
const rowY = (k: number) => 150 + k * GAP + 36 * alts.filter(([from]) => from <= k).length;

export default svg(
  width,
  rowY(msgs.length - 1) + 40,
  "A weekly or manual trigger runs sync.yml, which updates the upstream submodules and compares versions; when one changed it commits and tags, the tag starts the release workflow, which uploads binaries and publishes to Releases and Homebrew; otherwise it is a no-op.",
    alts.map(([from, to, label]) => zone(8, rowY(from) - 50, width - 16, rowY(to) - rowY(from) + 76, label)).join("") +
    parts.map(([name, note], i) => box(LEFT + i * PITCH, 30, bw, INK, name, note)).join("") +
    msgs
      .map(([f, t, label, dash], k) => {
        const y = rowY(k);
        const mark = step(26, y, k + 1);
        if (f === t) return mark + text(cx(f) - bw / 2, y + 4, label, "label", "start");
        return mark + line(cx(f), y, cx(t) + (t > f ? -2 : 2), y, label, { dash, labelX: (cx(f) + cx(t)) / 2 });
      })
      .join(""),
);
