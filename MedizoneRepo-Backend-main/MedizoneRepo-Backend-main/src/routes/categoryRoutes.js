// src/routes/categoryRoutes.js
const express = require("express");
const router = express.Router();
const categoryController = require("../controllers/categoryController");
const productController = require("../controllers/productController"); // ✅ Import this

const authenticate = require("../middleware/authMiddleware");

router.get("/", authenticate, categoryController.getCategories);
router.post("/", authenticate, categoryController.createCategory);

 // ✅ Now this will work

module.exports = router;
