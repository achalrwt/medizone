const express = require("express");
const multer = require("multer");
const authenticate = require("../middleware/authMiddleware");
const productController = require("../controllers/productController");
const supabase = require("../config/supabaseClient");
require("dotenv").config();
const { v4: uuidv4 } = require("uuid");
const router = express.Router();
const upload = require("../middleware/multer"); // your multer setup

router.get("/", productController.getAllProducts);
router.get("/by-category/:name", productController.getProductsByCategory); 
// GET all products (auth)
router.get("/list", authenticate, async (req, res) => {
  const { data, error } = await supabase.from("products").select("*");
  if (error) return res.status(500).json({ message: "Error fetching products", error: error.message });
  res.json(data);
});

// GET all products (no auth)
router.get("/all", async (req, res) => {
  const { data, error } = await supabase.from("products").select("*");
  if (error) return res.status(500).json({ message: "Error fetching products", error: error.message });
  res.json(data);
});



router.get("/fmanufacturer", authenticate, async (req, res) => {
  try {
    if (req.user.role === "master") {
      return res.status(403).json({ message: "Master admin should use the master endpoint" });
    }

    // Find manufacturer_id using user_id
    const { data: manufacturer, error: manufacturerError } = await supabase
      .from("manufacturers")
      .select("id")
      .eq("user_id", req.user.id)
      .single();
console.log("Logged-in user ID:", req.user.id);


    if (manufacturerError || !manufacturer) {
      return res.status(404).json({ message: "Manufacturer not found", error: manufacturerError?.message });
    }

    const manufacturerId = manufacturer.id;

    // Now fetch products for that manufacturer
    const { count, error: countError } = await supabase
      .from("products")
      .select("*", { count: "exact", head: true })
      .eq("manufacturer_id", manufacturerId);

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("manufacturer_id", manufacturerId);

    if (countError || error) {
      return res.status(500).json({
        message: "Error fetching products",
        error: (countError || error).message,
      });
    }

    res.json({ totalProducts: count, products: data });
  } catch (error) {
    res.status(500).json({ message: "Server Error", error: error.message });
  }
});



router.post(
  "/addProduct",
  authenticate,
  upload.fields([
    { name: "imageFiles", maxCount: 4 },
    { name: "videoFile", maxCount: 1 },
  ]),
  async (req, res) => {
    try {
      const loggedInUserId = req.user.id;
      console.log("🔐 Logged-in user ID:", loggedInUserId);

      // ✅ Step 1: Find Manufacturer by user_id
      // ✅ Step 1: Find or Create Manufacturer by user_id
// ✅ Step 1: Find Manufacturer by user_id
let manufacturer;
const { data: manufacturerData, error: manufacturerError } = await supabase
  .from("manufacturers")
  .select("id, user_id")
  .eq("user_id", loggedInUserId);

console.log("✅ Manufacturer Query Response =>", {
  manufacturerData,
  manufacturerError,
});

if (manufacturerError) {
  return res.status(400).json({
    message: "Error fetching manufacturers",
    error: manufacturerError.message,
  });
}

if (!manufacturerData || manufacturerData.length === 0) {
  // Try auto-create manufacturer
  const { data: newManufacturerData, error: createError } = await supabase
    .from("manufacturers")
    .insert([{ user_id: loggedInUserId, name: req.user.email || "Auto Manufacturer" }])
    .select();

  console.log("🆕 New Manufacturer Created =>", {
    newManufacturerData,
    createError,
  });

  if (createError) {
    return res.status(500).json({
      message: "❌ Could not auto-create manufacturer",
      error: createError.message,
    });
  }

  manufacturer = newManufacturerData[0];
} else {
  manufacturer = manufacturerData[0];
}



      // ✅ Step 2: Upload multiple images
let imageUrls = [];
if (req.files?.imageFiles && req.files.imageFiles.length > 0) {
  for (const image of req.files.imageFiles) {
    const imageName = `${uuidv4()}-${image.originalname}`;
    const { error: uploadErr } = await supabase.storage
      .from("product-images")
      .upload(imageName, image.buffer, {
        contentType: image.mimetype,
      });

    if (uploadErr) throw uploadErr;

    const { data: publicUrlData } = supabase.storage
      .from("product-images")
      .getPublicUrl(imageName);

    imageUrls.push(publicUrlData.publicUrl);
  }
}


      // ✅ Step 3: Upload video
      let videoUrl = "";
      if (req.files?.videoFile?.[0]) {
        const video = req.files.videoFile[0];
        const videoName = `${uuidv4()}-${video.originalname}`;

        const { error: videoError } = await supabase.storage
          .from("product-videos")
          .upload(videoName, video.buffer, { contentType: video.mimetype });

        if (videoError) throw videoError;

        const { data: publicUrlData } = supabase.storage
          .from("product-videos")
          .getPublicUrl(videoName);

        videoUrl = publicUrlData.publicUrl;
      }

      // ✅ Step 4: Insert product
      const {
  name,
  description,
  mrp,
  price,
  category,
  stock,
  location,
  company,
  size,
  returnPolicy,
} = req.body;

// 🧠 Convert 'size' into an array of text safely
let sizeArray = [];
try {
  if (typeof size === "string") {
    // Accept either JSON array string or comma-separated text
    if (size.trim().startsWith("[")) {
      sizeArray = JSON.parse(size);
    } else if (size.trim().length > 0) {
      sizeArray = size.split(",").map((s) => s.trim()).filter(Boolean);
    }
  } else if (Array.isArray(size)) {
    sizeArray = size;
  }
} catch (err) {
  console.warn("⚠️ Failed to parse size field:", size, err);
  sizeArray = [];
}

console.log("🧩 Parsed sizeArray:", sizeArray);

const { data: insertData, error: insertError } = await supabase
  .from("products")
  .insert([
    {
      name,
      description,
      mrp: mrp ? parseFloat(mrp) : 0,
      price: price ? parseFloat(price) : 0,
      category,
      stock: stock ? parseInt(stock) : 0,
      location,
      company,
      size: sizeArray, // ✅ ARRAY FIELD (works with Supabase text[])
      return_policy: returnPolicy || "no",
      imageUrl: JSON.stringify(imageUrls),
      videoUrl: videoUrl,
      manufacturer_id: manufacturer.id,
    },
  ])
  .select();

if (insertError) {
  console.error("Insert error:", insertError);
  return res.status(400).json({
    message: "Insert error",
    error: insertError.message,
  });
}

return res.status(201).json({
  message: "✅ Product added successfully",
  data: insertData,
});


      if (insertError) {
        console.error("Insert error:", insertError);
        return res.status(400).json({ message: "Insert error", error: insertError.message });
      }

      return res.status(201).json({
        message: "✅ Product added successfully",
        data: insertData,
      });

    } catch (error) {
      console.error("❗ Upload or DB error:", error.message);
      res.status(500).json({ message: "Upload or DB error", error: error.message });
    }
  }
);

// GET product by ID
router.get("/:id", async (req, res) => {
  try {
    const productId = req.params.id;

    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", productId)
      .single();

    if (error || !data) {
      return res.status(404).json({ success: false, message: "Product not found" });
    }

    res.json(data);
  } catch (err) {
    res.status(500).json({ success: false, message: err.message });
  }
});



router.put(
  "/:id",
  authenticate,
  upload.fields([
    { name: "imageFiles", maxCount: 4 },
    { name: "videoFile", maxCount: 1 },
  ]),
  productController.updateProductWithFiles
);






router.delete("/:id", authenticate, async (req, res) => {
  try {
    const productId = req.params.id;
    const userId = req.user.id;
    const userRole = req.user.role;

    console.log("Delete request - userRole:", userRole, "userId:", userId, "productId:", productId);

    // Build initial query to find the product with given ID
    let productQuery = supabase.from("products").select("*").eq("id", productId);

    // If user is not master, restrict to only products they own (manufacturer_id = userId)
    // if (userRole !== "master") {
    //   productQuery = productQuery.eq("manufacturer_id", userId);
    // }

    const { data: products, error: selectError } = await productQuery;

    if (selectError) {
      console.error("Error querying product:", selectError);
      return res.status(500).json({ message: "Database query error", error: selectError.message });
    }

    if (!products || products.length === 0) {
      return res.status(404).json({ message: "Product not found or not authorized" });
    }

    // Product found and user authorized - proceed to delete
    const { error: deleteError } = await supabase
      .from("products")
      .delete()
      .eq("id", productId);

    if (deleteError) {
      console.error("Error deleting product:", deleteError);
      return res.status(500).json({ message: "Error deleting product", error: deleteError.message });
    }

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    console.error("Server error:", error);
    res.status(500).json({ message: "Server error", error: error.message });
  }
});



// UPDATE stock
router.put('/update-stock/:id', authenticate, async (req, res) => {
  try {
    const productId = req.params.id;
    const quantityChangeRaw = req.body.quantity;

    console.log("🔍 Product ID from URL:", productId);
    console.log("📥 Quantity change from body (raw):", quantityChangeRaw);

    // ✅ Validate quantityChange (force to number)
    const quantityChange = Number(quantityChangeRaw);
    if (Number.isNaN(quantityChange)) {
      return res.status(400).json({ message: 'Invalid quantity change value' });
    }

    // 📦 Fetch product by ID
    const { data: products, error: fetchError } = await supabase
      .from('products')
      .select('*')
      .eq('id', productId);

    console.log("📦 Product fetch result:", products);

    if (fetchError) {
      console.error("❌ Error fetching product:", fetchError.message);
      return res.status(500).json({ message: 'Database error fetching product', error: fetchError.message });
    }

    if (!products || products.length === 0) {
      return res.status(404).json({ message: 'Product not found' });
    }

    const product = products[0];
    console.log("📦 Current stock (raw):", product.stock);

    // ✅ Ensure stock is an integer for calculation
    const currentStock = Number(product.stock);
    if (Number.isNaN(currentStock)) {
      return res.status(500).json({ message: 'Invalid stock value in database' });
    }

    console.log("🏭 Product manufacturer_id:", product.manufacturer_id);

    // 🏭 Fetch manufacturer linked to the logged-in user
    const { data: manufacturerData, error: manufacturerError } = await supabase
      .from('manufacturers')
      .select('id')
      .eq('user_id', req.user.id)
      .single();

    console.log("🏭 Manufacturer fetch result:", manufacturerData);

    if (manufacturerError) {
      console.error("❌ Error fetching manufacturer:", manufacturerError.message);
      return res.status(500).json({ message: 'Database error fetching manufacturer', error: manufacturerError.message });
    }

    // 🚫 If manufacturer doesn't exist
    if (!manufacturerData) {
      return res.status(403).json({ message: 'Manufacturer not found or unauthorized' });
    }

    // ❌ Authorization check
    if (product.manufacturer_id !== manufacturerData.id) {
      console.error("❌ Authorization failed: mismatch manufacturer_id");
      return res.status(403).json({ message: "Not authorized to update this product" });
    }

    // 📊 Calculate new stock
    const newStock = currentStock + quantityChange;
    console.log("📊 New stock calculated:", newStock);

    if (newStock < 0) {
      return res.status(400).json({ message: 'Insufficient stock' });
    }

    // 💾 Update stock in Supabase (send integer only)
    const { data: updatedProduct, error: updateError } = await supabase
      .from('products')
      .update({
        stock: newStock,
        updated_at: new Date().toISOString()
      })
      .eq('id', productId)
      .select();

    console.log("📦 Update result:", updatedProduct);

    if (updateError) {
      console.error("❌ Stock update failed:", updateError.message);
      return res.status(500).json({ message: 'Stock update failed', error: updateError.message });
    }

    res.json({
      success: true,
      message: 'Stock updated successfully',
      product: updatedProduct[0],
    });

  } catch (error) {
    console.error('🔥 Unexpected error updating stock:', error);
    res.status(500).json({ message: 'Server Error', error: error.message });
  }
});



module.exports = router;
