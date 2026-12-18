import { readFileSync } from "node:fs";
import { resolve } from "node:path";
import { describe, expect, it } from "vitest";
import { agentCards, infraCards, stages } from "./stages.js";
import { tooltips } from "./tooltips.js";

const stageKeys = stages.flatMap((s) => s.cards.map((c) => c.tooltip));
const gridKeys = [...agentCards, ...infraCards].map((c) => c.tooltip);

// Tooltips opened by a literal _openTooltip("key") call in the app shell.
const appSource = readFileSync(
  resolve(__dirname, "../components/workflow-app.ts"),
  "utf8",
);
const literalKeys = [...appSource.matchAll(/_openTooltip\("([a-z]+)"\)/g)].map(
  (m) => m[1] ?? "",
);

const referenced = new Set([...stageKeys, ...gridKeys, ...literalKeys]);

function allText(): string[] {
  return [
    ...Object.values(tooltips).flatMap((t) => [
      t.title,
      t.subtitle,
      t.body,
      ...t.details.map((d) => (typeof d === "string" ? d : d.text)),
      ...(t.docGap?.missing ?? []),
      t.automationOpportunity?.what ?? "",
    ]),
    ...stages.flatMap((s) => s.cards.flatMap((c) => [c.name, c.role])),
    ...[...agentCards, ...infraCards].flatMap((c) => [c.title, c.body]),
  ];
}

describe("content data", () => {
  it("every card opens an existing tooltip", () => {
    const missing = [...referenced].filter((k) => !(k in tooltips));
    expect(missing).toEqual([]);
  });

  it("every tooltip is opened by some card", () => {
    const orphans = Object.keys(tooltips).filter((k) => !referenced.has(k));
    expect(orphans).toEqual([]);
  });

  it("every stage has 3 or 4 cards", () => {
    const off = stages
      .filter((s) => s.cards.length < 3 || s.cards.length > 4)
      .map((s) => `${s.number} ${s.title}: ${s.cards.length}`);
    expect(off).toEqual([]);
  });

  it("card tooltip keys are unique across stages", () => {
    const dupes = stageKeys.filter((k, i) => stageKeys.indexOf(k) !== i);
    expect(dupes).toEqual([]);
  });

  // Counts of things that grow elsewhere ("21 reusable workflows",
  // "60+ skills") went stale within months. Name the categories instead.
  it("states no counts of workflows, skills, projects or workspaces", () => {
    const counted =
      /\b\d+\+?\s+(reusable\s+)?(workflows?|plugin skills|skills|active org projects|(Terraform Cloud )?workspaces)\b/i;
    expect(allText().filter((t) => counted.test(t))).toEqual([]);
  });
});
