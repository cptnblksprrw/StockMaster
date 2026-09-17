function buildItemName({ manufacturer, style, colour }) {
  return [manufacturer, style, colour]
    .map((value) => (value == null ? "" : String(value).trim()))
    .filter(Boolean)
    .join(" ");
}

function parseGenerationQuantity(value) {
  const normalized = typeof value === "string" ? value.trim() : value;
  const quantity = Number(normalized);

  if (!Number.isSafeInteger(quantity) || quantity <= 0) {
    return null;
  }

  return quantity;
}

module.exports = { buildItemName, parseGenerationQuantity };
