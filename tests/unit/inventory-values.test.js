const test = require("node:test");
const assert = require("node:assert/strict");
const { buildItemName, parseGenerationQuantity } = require("../../lib/inventory-values");

test("buildItemName produces the established manufacturer/style/colour name", () => {
  assert.equal(
    buildItemName({ manufacturer: " Shaw ", style: "Endura Plus", colour: " Driftwood " }),
    "Shaw Endura Plus Driftwood"
  );
});

test("buildItemName omits missing parts and extra whitespace", () => {
  assert.equal(buildItemName({ manufacturer: "Shaw", style: null, colour: "Blue" }), "Shaw Blue");
});

test("parseGenerationQuantity accepts positive whole numbers", () => {
  assert.equal(parseGenerationQuantity(" 2 "), 2);
  assert.equal(parseGenerationQuantity(1), 1);
});

test("parseGenerationQuantity rejects quantities that could create the wrong count", () => {
  for (const value of [undefined, "", "0", "-1", "1.5", "two", Number.MAX_SAFE_INTEGER + 1]) {
    assert.equal(parseGenerationQuantity(value), null, `expected ${String(value)} to be rejected`);
  }
});
