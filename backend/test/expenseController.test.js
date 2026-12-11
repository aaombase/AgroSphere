const test = require("node:test");
const assert = require("node:assert/strict");
const { getMonthRange } = require("../src/controllers/expenseController");

test("builds an inclusive-start and exclusive-end UTC range for a month", () => {
  const { start, end } = getMonthRange("2026-12");
  assert.equal(start.toISOString(), "2026-12-01T00:00:00.000Z");
  assert.equal(end.toISOString(), "2027-01-01T00:00:00.000Z");
});

test("handles leap-year February boundaries", () => {
  const { start, end } = getMonthRange("2028-02");
  assert.equal(start.toISOString(), "2028-02-01T00:00:00.000Z");
  assert.equal(end.toISOString(), "2028-03-01T00:00:00.000Z");
});

test("rejects malformed or out-of-range month values", () => {
  for (const month of ["", "2026-00", "2026-13", "26-12", "2026/12"]) {
    assert.throws(() => getMonthRange(month), /Month must use YYYY-MM format/);
  }
});
