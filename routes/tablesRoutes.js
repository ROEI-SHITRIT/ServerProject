const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");
const tablesController = require("../controllers/tablesController");

router.get("/tables", requireAuth, (req, res) => tablesController.showPage(req, res));

module.exports = router;
