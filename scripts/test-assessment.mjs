import assert from "node:assert/strict";
import { test } from "node:test";
import { checkValues, readSnapshot, updateValue, visibleFields } from "../app/area/assessments/meniscus-model.ts";

test("vuoto e sconosciuto non certificano l’assenza di procedure associate", () => {
  assert(checkValues({}).some(issue => issue.field === "associated" && issue.kind === "missing"));
  assert(checkValues({ associated: "unknown" }).some(issue => issue.field === "associated" && issue.kind === "review"));
  assert(!checkValues({ associated: "absent" }).some(issue => issue.field === "associated"));
  assert(checkValues({ associated: "present" }).some(issue => issue.field === "associated" && issue.kind === "review"));
});

test("le procedure associate richiedono un dettaglio visibile", () => {
  assert(!visibleFields({ associated: "absent" }).some(field => field.id === "associatedDetails"));
  assert(checkValues({ associated: "present" }).some(issue => issue.field === "associatedDetails"));
});

test("cambiare un ramo elimina anche i dettagli annidati non più applicabili", () => {
  const values = { activeRomStatus: "measured", extensionType: "deficit", extensionDegrees: "5", flexionDegrees: "110", romMethod: "Goniometro" };
  const updated = updateValue(values, "activeRomStatus", "not_measured");
  for (const key of ["extensionType", "extensionDegrees", "flexionDegrees", "romMethod"]) assert(!(key in updated));
  assert(visibleFields(updated).some(field => field.id === "activeRomReason"));
});

test("ROM passivo e test massimali non sono obblighi universali di ingresso", () => {
  const issues = checkValues({});
  for (const key of ["passiveStatus", "strengthStatus", "performanceStatus", "promStatus"]) assert(!issues.some(issue => issue.field === key));
  assert(checkValues({ strengthStatus: "measured" }).some(issue => issue.field === "strengthResult"));
});

test("una misura non rilevata richiede motivo e rimane da riesaminare", () => {
  const issues = checkValues({ effusionStatus: "not_measured", effusionReason: "Non disponibile alla visita" });
  assert(issues.some(issue => issue.field === "effusionStatus" && issue.kind === "review"));
  assert(!issues.some(issue => issue.field === "effusionReason"));
});

test("zero è un valore registrato e NRS non equivale a VAS", () => {
  assert(!checkValues({ painScale: "nrs", painValue: "0" }).some(issue => issue.field === "painValue"));
  assert(checkValues({ painScale: "nrs", painValue: "40" }).some(issue => issue.field === "painValue" && issue.kind === "invalid"));
  assert(!checkValues({ painScale: "vas", painValue: "40" }).some(issue => issue.field === "painValue"));
  assert(!("painValue" in updateValue({ painScale: "nrs", painValue: "4" }, "painScale", "description")));
  assert(!("painValue" in updateValue({ painScale: "nrs", painValue: "4" }, "painScale", "vas")));
});

test("date incoerenti e consulti necessari rimangono visibili", () => {
  assert(checkValues({ assessmentDate: "2026-12-01", operationDate: "2026-12-02" }).some(issue => issue.field === "operationDate" && issue.kind === "review"));
  assert(checkValues({ assessmentDate: "2026-02-31" }).some(issue => issue.field === "assessmentDate" && issue.kind === "invalid"));
  assert(checkValues({ screening: "refer", consult: "Richiesto" }).some(issue => issue.field === "screening" && issue.kind === "review"));
});

test("una selezione importata non prevista non supera la verifica", () => {
  assert(checkValues({ weightBearing: "free_by_default" }).some(issue => issue.field === "weightBearing" && issue.kind === "invalid"));
});

test("bozze danneggiate o con schema diverso non vengono usate", () => {
  for (const raw of [null, "{", "null", "{}", JSON.stringify({ schema: "other" })]) assert.equal(readSnapshot(raw), null);
  const snapshot = readSnapshot(JSON.stringify({ schema: "apm-intake-v1", savedAt: "2026-12-26T10:00:00Z", author: "Clinico fittizio", values: { side: "left", unexpected: "ignored", painValue: 4 } }));
  assert.equal(snapshot.values.side, "left");
  assert(!("unexpected" in snapshot.values));
  assert(!("painValue" in snapshot.values));
});
