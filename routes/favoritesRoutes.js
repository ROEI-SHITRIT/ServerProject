const express = require("express");
const router = express.Router();
const requireAuth = require("../middleware/requireAuth");
const favoritesController = require("../controllers/favoritesController");

router.use(requireAuth);

router.get("/favorites", (req, res) => favoritesController.showPage(req, res));
router.get("/api/favorites", (req, res) => favoritesController.list(req, res));
router.get("/api/youtube/search", (req, res) => favoritesController.search(req, res));
router.post("/api/favorites", (req, res) => favoritesController.add(req, res));
router.delete("/api/favorites/:id", (req, res) => favoritesController.remove(req, res));
router.patch("/api/favorites/order", (req, res) => favoritesController.updateOrder(req, res));

module.exports = router;
