const mongoose = require("mongoose");
const { buildItemName } = require('../lib/inventory-values');

const templateSchema = new mongoose.Schema({
  manufacturer: { type: String, required: true },
  colour: { type: String, required: true },
  style: { type: String, required: true },
  name: String,
  measurement1: { type: Number, required: true },
  unit1: { type: String, default: "Units" },
  measurement2: { type: String, required: false },
  unit2: { type: String, default: "Units" },
  category: { type: String, required: true },
  description: { type: String, required: false },
  price: { type: Number, required: true },
  image: { type: String, default: null },
  itemCount: { type: Number, default: 0 }, // Tracks items created from this template
}, { timestamps: true });

templateSchema.pre('validate', function (next) {
    this.name = buildItemName(this);
    next();
});

module.exports = mongoose.model("Template", templateSchema);
