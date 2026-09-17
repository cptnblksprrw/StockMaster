const express = require("express");

function createScanRouter({ Item }) {
  const router = express.Router();

  router.get("/scan-item", (req, res) => {
    res.render("scan-item", { item: null, error: null });
  });

  router.post("/scan-item", async (req, res) => {
    const barcode = typeof req.body.barcode === "string" ? req.body.barcode.trim() : "";

    if (!barcode) {
      return res.status(400).render("scan-item", {
        item: null,
        error: "Enter or scan a barcode.",
      });
    }

    try {
      const item = await Item.findOne({ barcode });
      if (!item) {
        return res.status(404).render("scan-item", {
          item: null,
          error: "Item not found.",
        });
      }

      return res.render("scan-item", { item, error: null });
    } catch (error) {
      return res.status(500).send("Error scanning item.");
    }
  });

  return router;
}

module.exports = createScanRouter;
