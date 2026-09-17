const test = require("node:test");
const assert = require("node:assert/strict");
const { assertSafeTestDatabase } = require("../helpers/test-database");

test("accepts a clearly named database in the test environment", () => {
  assert.equal(assertSafeTestDatabase({ NODE_ENV: "test", DB_NAME: "stockmaster_test" }), "stockmaster_test");
});

test("refuses test database use outside NODE_ENV=test", () => {
  assert.throws(() => assertSafeTestDatabase({ NODE_ENV: "production", DB_NAME: "stockmaster_test" }));
});

test("refuses missing or ambiguous database names", () => {
  assert.throws(() => assertSafeTestDatabase({ NODE_ENV: "test" }));
  assert.throws(() => assertSafeTestDatabase({ NODE_ENV: "test", DB_NAME: "stockmaster" }));
});
