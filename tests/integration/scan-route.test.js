const test = require("node:test");
const assert = require("node:assert/strict");
const path = require("node:path");
const express = require("express");
const request = require("supertest");
const createScanRouter = require("../../routes/scan");

function createTestApp(findOne) {
  const app = express();
  app.set("view engine", "ejs");
  app.set("views", path.join(__dirname, "../../views"));
  app.use(express.urlencoded({ extended: true }));
  app.use(createScanRouter({ Item: { findOne } }));
  return app;
}

test("GET /scan-item returns the scanner empty state", async () => {
  const response = await request(createTestApp(async () => null)).get("/scan-item");
  assert.equal(response.status, 200);
  assert.match(response.text, /name="barcode"/);
});

test("POST /scan-item rejects an empty barcode without querying", async () => {
  let queried = false;
  const response = await request(createTestApp(async () => { queried = true; }))
    .post("/scan-item")
    .type("form")
    .send({ barcode: "   " });

  assert.equal(response.status, 400);
  assert.equal(queried, false);
  assert.match(response.text, /Enter or scan a barcode\./);
});

test("POST /scan-item renders an explicit not-found state", async () => {
  const response = await request(createTestApp(async () => null))
    .post("/scan-item")
    .type("form")
    .send({ barcode: "missing" });

  assert.equal(response.status, 404);
  assert.match(response.text, /Item not found\./);
});

test("POST /scan-item renders a found item", async () => {
  const item = {
    _id: "item-1",
    name: "Shaw Endura Plus Driftwood",
    barcode: "BC123",
    measurement1: 10,
    unit1: "ft",
    category: "Flooring",
    price: 12.5,
    description: "Test item",
    availability: "in stock",
    image: null,
  };
  const response = await request(createTestApp(async (query) => {
    assert.deepEqual(query, { barcode: "BC123" });
    return item;
  }))
    .post("/scan-item")
    .type("form")
    .send({ barcode: " BC123 " });

  assert.equal(response.status, 200);
  assert.match(response.text, /Shaw Endura Plus Driftwood/);
});
