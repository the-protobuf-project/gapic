// Gapic: detecting a changed version and tagging it.

import { box, boxWidth, INK, line, loop, SOURCE, step, svg, text, zone, type Hue } from "./kit/diagram.ts";

type Cell = { c: number; r: number; name: string; note?: string; hue?: Hue };
const cells: Record<string, Cell> = {
  BUMP: { c: 0, r: 0.5, name: "bump submodule pointers" },
  DIFF: { c: 1, r: 0.5, name: "version changed?" },
  NOOP: { c: 2, r: 0, name: "no-op" },
  TAG: { c: 2, r: 1, name: "commit bump + push", note: "go-v* · ts-v* · py-v* · rs-v*" },
};
// [from, to, label, dashed]
const edges: [string, string, string?, boolean?, { labelX?: number; labelY?: number }?][] = [
  ["BUMP", "DIFF", "detect-versions.sh"],
  ["DIFF", "NOOP", "no", false, {"labelX":570,"labelY":66}],
  ["DIFF", "TAG", "yes", false, {"labelX":572,"labelY":190}],
];

const LEFT = 20;
const TOP = 50;
const ROW = 84;
const gaps = [150,90];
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
  TOP + 1 * ROW + 56 + 30,
  "After the bump, detect-versions.sh checks whether a version changed; if not nothing happens, if so the bump is committed and pushed with the go-v*, ts-v*, py-v* and rs-v* tags.",

    edges.map(route).join("") +
    Object.entries(cells).map(([id, n]) => box(X(id), Y(id), w[n.c], n.hue ?? INK, n.name, n.note)).join(""),
);
