// Gapic: the weekly sync of the upstream generators.

import { box, boxWidth, INK, line, loop, SOURCE, step, svg, text, zone, type Hue } from "./kit/diagram.ts";

type Cell = { c: number; r: number; name: string; note?: string; hue?: Hue };
const cells: Record<string, Cell> = {
  GO: { c: 0, r: 0, name: "gapic-generator-go" },
  ND: { c: 0, r: 1, name: "google-cloud-node", note: "· gapic-generator-typescript" },
  PY: { c: 0, r: 2, name: "google-cloud-python", note: "· gapic-generator (python)" },
  RS: { c: 0, r: 3, name: "librarian", note: "· rust generator" },
  SYNC: { c: 1, r: 1.5, name: "sync.yml", note: "once a week · manual" },
  BUMP: { c: 2, r: 1.5, name: "bump submodule pointers" },
};
// [from, to, label, dashed]
const edges: [string, string, string?, boolean?][] = [
  ["GO", "SYNC"],
  ["ND", "SYNC"],
  ["PY", "SYNC"],
  ["RS", "SYNC"],
  ["SYNC", "BUMP", "git submodule update --remote"],
];

const LEFT = 20;
const TOP = 50;
const ROW = 84;
const gaps = [56,240];
const ncol = 3;
const w = Array.from({ length: ncol }, (_, c) =>
  Math.max(c === 0 ? 385 : 0, ...Object.values(cells).filter((n) => n.c === c).map((n) => boxWidth(n.name, n.note))),
);
const x: number[] = [];
w.reduce((acc, v, c) => ((x[c] = acc), acc + v + (gaps[c] ?? 0)), LEFT);
const X = (id: string) => x[cells[id].c];
const Y = (id: string) => TOP + cells[id].r * ROW;
const cy = (id: string) => Y(id) + 28;

function route([f, t, label = "", dash = false]: [string, string, string?, boolean?]): string {
  const a = cells[f];
  const b = cells[t];
  if (f === t) return loop(X(f) + w[a.c] - 30, X(f) + 30, Y(f) + 56, 40, label);
  if (a.c === b.c) {
    const down = b.r > a.r;
    const px = X(f) + w[a.c] / 2;
    return line(px, down ? Y(f) + 56 : Y(f), px, down ? Y(t) - 2 : Y(t) + 58, label, { dash, labelX: px + 12 + label.length * 3.6 });
  }
  if (b.c > a.c) return line(X(f) + w[a.c], cy(f), X(t) - 2, cy(t), label, { dash });
  return line(X(f), cy(f), X(t) + w[b.c] + 2, cy(t), label, { dash });
}

export default svg(
  x[ncol - 1] + w[ncol - 1] + LEFT,
  TOP + 3 * ROW + 56 + 30,
  "The four Google upstream submodules are untouched; sync.yml runs once a week or by hand, updates them with git submodule update --remote and bumps the submodule pointers.",
    zone(x[0] - 16, TOP + 0 * ROW - 34, x[0] + w[0] - x[0] + 32, (3 - 0) * ROW + 56 + 48, "Google upstreams (git submodules, untouched)") +
    edges.map(route).join("") +
    Object.entries(cells).map(([id, n]) => box(X(id), Y(id), w[n.c], n.hue ?? INK, n.name, n.note)).join(""),
);
