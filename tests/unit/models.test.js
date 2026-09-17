const test = require("node:test");
const assert = require("node:assert/strict");
const Item = require("../../models/Item");
const Template = require("../../models/Template");

const validFields = {
  manufacturer: "Shaw",
  colour: "Driftwood",
  style: "Endura Plus",
  measurement1: 10,
  category: "Flooring",
  price: 12.5,
};

test("item validation generates its display name without a database", async () => {
  const item = new Item({ ...validFields, barcode: "BC-TEST-1" });
  await item.validate();
  assert.equal(item.name, "Shaw Endura Plus Driftwood");
});

test("template validation generates its display name and has timestamps enabled", async () => {
  const template = new Template(validFields);
  await template.validate();
  assert.equal(template.name, "Shaw Endura Plus Driftwood");
  assert.ok(Template.schema.path("createdAt"));
  assert.ok(Template.schema.path("updatedAt"));
});
