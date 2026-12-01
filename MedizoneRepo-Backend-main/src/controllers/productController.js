
const supabase = require("../config/supabaseClient");
// 📊 Get Total Products
exports.getTotalProducts = async (req, res) => {
  try {
    const { count, error } = await supabase
      .from("products")
      .select("*", { count: "exact", head: true });

    if (error) throw error;

    res.json({ totalProducts: count });
  } catch (error) {
    res.status(500).json({ message: "Server error", error: error.message });
  }
};

// 📌 Add Product (Master Admin - no manufacturer binding)
exports.addProduct = async (req, res) => {
  try {
    const userId = req.user.id; // logged-in user's ID

    // 🔍 Step 1: Find manufacturer linked to this user
    const { data: manufacturer, error: mfError } = await supabase
      .from("manufacturers")
      .select("id")
      .eq("user_id", userId)
      .single();

    if (mfError || !manufacturer) {
      return res.status(403).json({ message: "❌ Manufacturer not found or unauthorized" });
    }

    // 🔍 Step 2: Build product payload, ignoring manufacturer_id from frontend
    const { manufacturer_id, ...bodyWithoutManufacturer } = req.body;

    const newProduct = {
      ...bodyWithoutManufacturer,     // take all other fields
      manufacturer_id: manufacturer.id, // ✅ always override with manufacturers.id
    };
console.log('Inserting product with manufacturer_id:', newProduct.manufacturer_id);
    // 🔍 Step 3: Insert into products table
    const { data, error } = await supabase
      .from("products")
      .insert([newProduct])
      .select()
      .single();

    if (error) throw error;

    res.status(201).json(data);
  } catch (error) {
    console.error("❌ Error adding product:", error.message);
    res.status(500).json({ message: "Insert error", error: error.message });
  }
};




// 📌 Get All Products (For Master Admin)
exports.getAllProducts = async (req, res) => {
  try {
    const { data, error } = await supabase.from("products").select("*");

    if (error) throw error;

    res.json(data);
  } catch (error) {
    console.error("Error in getAllProducts:", error);
    res.status(500).json({ message: "Error fetching products", error: error.message });
  }
};

// 📌 Get Single Product by ID
exports.getProductById = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("id", req.params.id)
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ message: "Product not found" });

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Error fetching product", error: error.message });
  }
};

// 📌 Update Product
exports.updateProduct = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("products")
      .update(req.body)
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ message: "Product not found" });

    res.json(data);
  } catch (error) {
    res.status(500).json({ message: "Error updating product", error: error.message });
  }
};

// 📌 Delete Product
exports.deleteProduct = async (req, res) => {
  try {
    const { data, error } = await supabase
      .from("products")
      .delete()
      .eq("id", req.params.id)
      .select()
      .single();

    if (error) throw error;
    if (!data) return res.status(404).json({ message: "Product not found" });

    res.json({ message: "Product deleted successfully" });
  } catch (error) {
    res.status(500).json({ message: "Error deleting product", error: error.message });
  }
};


exports.getProductsByCategory = async (req, res) => {
  const categoryName = req.params.name;

  try {
    const { data, error } = await supabase
      .from("products")
      .select("*")
      .eq("category", categoryName);

    if (error) throw error;

    res.json(data);
  } catch (error) {
    res.status(500).json({
      message: "Error fetching products",
      error: error.message,
    });
  }
};

// 📦 Update Product with Image/Video (for Manufacturer)
exports.updateProductWithFiles = async (req, res) => {
  try {
    const productId = req.params.id;
    const userId = req.user.id;

    // Step 1: Find manufacturer by user ID
    const { data: manufacturer, error: mfError } = await supabase
      .from("manufacturers")
      .select("id")
      .eq("user_id", userId)
      .single();

    if (mfError || !manufacturer) {
      return res.status(403).json({ message: "Manufacturer not found or unauthorized" });
    }

    // Step 2: Check if product belongs to manufacturer
    const { data: productData, error: productError } = await supabase
      .from("products")
      .select("manufacturer_id, imageUrl, videoUrl")
      .eq("id", productId)
      .single();

    if (productError || !productData) {
      return res.status(404).json({ message: "Product not found" });
    }

    if (productData.manufacturer_id !== manufacturer.id) {
      return res.status(403).json({ message: "Unauthorized: not your product" });
    }

    let updates = { ...req.body };

    if (updates.mrp) updates.mrp = Number(updates.mrp);
    if (updates.price) updates.price = Number(updates.price);
    if (updates.stock) updates.stock = Number(updates.stock);

    // Rename returnPolicy to return_policy if present
    if (updates.returnPolicy) {
      updates.return_policy = updates.returnPolicy;
      delete updates.returnPolicy;
    }

    const { v4: uuidv4 } = require("uuid");

    // 🔁 Handle image upload
    if (req.files?.imageFiles?.[0]) {
      const image = req.files.imageFiles[0];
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

      updates.imageUrl = publicUrlData.publicUrl;
    }

    // 🔁 Handle video upload
    if (req.files?.videoFile?.[0]) {
      const video = req.files.videoFile[0];
      const videoName = `${uuidv4()}-${video.originalname}`;
      const { error: uploadErr } = await supabase.storage
        .from("product-videos")
        .upload(videoName, video.buffer, {
          contentType: video.mimetype,
        });

      if (uploadErr) throw uploadErr;

      const { data: publicUrlData } = supabase.storage
        .from("product-videos")
        .getPublicUrl(videoName);

      updates.videoUrl = publicUrlData.publicUrl;
    }

    // ✅ Final update
    const { data: updated, error: updateError } = await supabase
      .from("products")
      .update(updates)
      .eq("id", productId)
      .select()
      .single();

    if (updateError) {
      return res.status(500).json({ message: "Update failed", error: updateError.message });
    }

    res.status(200).json({ message: "✅ Product updated", product: updated });
  } catch (error) {
    console.error("🛑 Update error:", error.message);
    res.status(500).json({ message: "Server error", error: error.message });
  }
};
