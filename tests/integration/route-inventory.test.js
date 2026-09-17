const test = require("node:test");
const assert = require("node:assert/strict");
const routes = require("../helpers/route-inventory");

test("route inventory records every current endpoint and response type", () => {
  assert.equal(routes.length, 22);
  assert.equal(new Set(routes.map(([method, route]) => `${method} ${route}`)).size, routes.length);
  assert.ok(routes.every((entry) => entry.length === 3 && entry.every(Boolean)));
});
