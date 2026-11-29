
const express = require("express");

const { getRiders } = require("../controllers/userController");

const protect = require("../middleware/authMiddleware");
const authorizeRoles = require("../middleware/roleMiddleware");

const router = express.Router();

router.get(
  "/riders",
  protect,
  authorizeRoles("admin"),
  getRiders
);

module.exports = router;
