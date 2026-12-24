const express = require("express");
const { askMatch } = require("../controllers/askController");
const { protect } = require("../middleware/authMiddleware");
const router = express.Router();
router.post("/:id/ask", protect, askMatch);
console.log("Ask routes registered:", router.stack.map((route) => ({
  method: Object.keys(route.route.methods)[0],
  path: route.route.path,
})));
module.exports = router;