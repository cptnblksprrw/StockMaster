const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const ejs = require("ejs");

const viewPath = path.join(__dirname, "../../views/scan-item.ejs");

test("scan view renders its empty state without dereferencing a missing item", async () => {
  const html = await ejs.renderFile(viewPath, { item: null, error: null });
  assert.match(html, /Scan Item/);
  assert.match(html, /name="barcode"/);
});

test("scan view renders a not-found error without dereferencing a missing item", async () => {
  const html = await ejs.renderFile(viewPath, { item: null, error: "Item not found." });
  assert.match(html, /Item not found\./);
});

test("scan modal submits to the implemented POST endpoint", async () => {
  const partialPath = path.join(__dirname, "../../views/partials/scan-item.ejs");
  const html = await ejs.renderFile(partialPath);
  assert.match(html, /action="\/scan-item" method="POST"/);
});
