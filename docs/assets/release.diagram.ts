// Gapic: from a pushed tag to the published releases.

import { box, boxWidth, INK, line, loop, SOURCE, step, svg, text, zone, type Hue } from "./kit/diagram.ts";

type Cell = { c: number; r: number; name: string; note?: string; hue?: Hue };
const cells: Record<string, Cell> = {
  TAG: { c: 0, r: 1.5, name: "commit bump + push", note: "go-v* · ts-v* · py-v* · rs-v*" },
  RG: { c: 1, r: 0, name: "release-go.yml" },
  RN: { c: 1, r: 1, name: "release-node.yml" },
  RP: { c: 1, r: 2, name: "release-python.yml" },
  RR: { c: 1, r: 3, name: "release-rust.yml" },
  GHR: { c: 2, r: 0.5, name: "GitHub Releases" },
  TAP: { c: 2, r: 2, name: "Homebrew tap" },
  SCOOP: { c: 2, r: 3.5, name: "Scoop bucket" },
};
// [from, to, label, dashed]
const edges: [string, string, string?, boolean?, { labelX?: number; labelY?: number }?][] = [
  ["TAG", "RG"],
  ["TAG", "RN"],
  ["TAG", "RP"],
  ["TAG", "RR"],
  ["RG", "GHR"],
  ["RN", "GHR"],
  ["RP", "GHR"],
  ["RR", "GHR"],
  ["RG", "TAP"],
  ["RN", "TAP"],
  ["RP", "TAP"],
  ["RR", "TAP"],
  ["RG", "SCOOP", "optional", true, {"labelX":535,"labelY":396}],
];

const LEFT = 20;
const TOP = 50;
const ROW = 84;
const gaps = [56,87];
const ncol = 3;
const w = Array.from({ length: ncol }, (_, c) =>
  Math.max(0, ...Object.values(cells).filter((n) => n.c === c).map((n) => boxWidth(n.name, n.note))),
);
const x: number[] = [];
w.reduce((acc, v, c) => ((x[c] = acc), acc + v + (gaps[c] ?? 0)), LEFT);
const X = (id: string) => x[cells[id].c];
const Y = (id: string) => TOP + cells[id].r * ROW;
const cy = (id: string) => Y(id) + 28;

function route([f, t, label = "", dash = false, at = {}]: [string, string, string?, boolean?, { labelX?: number; labelY?: number }?]): string {
  const a = cells[f];
  const b = cells[t];
  if (f === t) return loop(X(f) + w[a.c] - 30, X(f) + 30, Y(f) + 56, 40, label);
  if (a.c === b.c) {
    const down = b.r > a.r;
    const px = X(f) + w[a.c] / 2;
    return line(px, down ? Y(f) + 56 : Y(f), px, down ? Y(t) - 2 : Y(t) + 58, label, { dash, labelX: px + 12 + label.length * 3.6, ...at });
  }
  if (b.c > a.c) return line(X(f) + w[a.c], cy(f), X(t) - 2, cy(t), label, { dash, ...at });
  return line(X(f), cy(f), X(t) + w[b.c] + 2, cy(t), label, { dash, ...at });
}

export default svg(
  x[ncol - 1] + w[ncol - 1] + LEFT,
  TOP + 3.5 * ROW + 56 + 30,
  "The pushed tags start release-go, release-node, release-python and release-rust, which all publish to GitHub Releases and the Homebrew tap; the Go one optionally also to a Scoop bucket.",

    edges.map(route).join("") +
    Object.entries(cells).map(([id, n]) => box(X(id), Y(id), w[n.c], n.hue ?? INK, n.name, n.note)).join(""),
);
