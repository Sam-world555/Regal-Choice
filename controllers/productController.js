// FILE: ecommerce-backend/controllers/productController.js
const Product = require("../models/Product");

const toBool = (value) => value === true || value === "true";

// ReDoS fix: Escape special characters in search keyword
const escapeRegex = (text) => text.replace(/[.*+?^${}()|[\]\\]/g, "\\$&");

const addProduct = async (req, res) => {
  try {
    const { name, price, description, category, stock, sku, featured, bestseller } = req.body;
    const images = req.files ? req.files.map((file) => file.path) : [];

    const product = await Product.create({
      name,
      price: Number(price),
      description: description || "",
      category,
      stock: stock === undefined || stock === "" ? 0 : Number(stock),
      sku: sku || "",
      featured: toBool(featured),
      bestseller: toBool(bestseller),
      image: images.length > 0 ? images[0] : "",
      images,
    });

    res.status(201).json({ message: "Product Added Successfully", product });
  } catch (error) {
    console.log("ADD PRODUCT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

const getProducts = async (req, res) => {
  try {
    // Apply ReDoS escape here
    const keyword = req.query.keyword
      ? {
          $or: [
            { name: { $regex: escapeRegex(req.query.keyword), $options: "i" } },
            { category: { $regex: escapeRegex(req.query.keyword), $options: "i" } },
            { description: { $regex: escapeRegex(req.query.keyword), $options: "i" } },
          ],
        }
      : {};

    const products = await Product.find(keyword);
    res.status(200).json(products);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const getSingleProduct = async (req, res) => {
  try {
    const product = await Product.findById(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json(product);
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

const updateProduct = async (req, res) => {
  try {
    // Mass-assignment fix: Whitelist only allowed fields
    const allowedUpdates = [
      "name", "price", "description", "category", "stock", "sku", "featured", "bestseller"
    ];
    const updateData = {};

    allowedUpdates.forEach((field) => {
      if (req.body[field] !== undefined) {
        if (["price", "stock"].includes(field)) {
          updateData[field] = req.body[field] === "" ? 0 : Number(req.body[field]);
        } else if (["featured", "bestseller"].includes(field)) {
          updateData[field] = toBool(req.body[field]);
        } else {
          updateData[field] = req.body[field];
        }
      }
    });

    if (req.files && req.files.length > 0) {
      updateData.images = req.files.map((file) => file.path);
      updateData.image = updateData.images[0];
    }

    const product = await Product.findByIdAndUpdate(req.params.id, updateData, { new: true, runValidators: true });
    if (!product) return res.status(404).json({ message: "Product not found" });

    res.status(200).json({ message: "Product Updated Successfully", product });
  } catch (error) {
    console.log("UPDATE PRODUCT ERROR:", error);
    res.status(500).json({ message: error.message });
  }
};

const deleteProduct = async (req, res) => {
  try {
    const product = await Product.findByIdAndDelete(req.params.id);
    if (!product) return res.status(404).json({ message: "Product not found" });
    res.status(200).json({ message: "Product Deleted Successfully" });
  } catch (error) {
    res.status(500).json({ message: error.message });
  }
};

module.exports = { addProduct, getProducts, getSingleProduct, updateProduct, deleteProduct };