// server.js — MERN backend with Products + Cart

const express = require("express");
const mongoose = require("mongoose");
const cors = require("cors");

const app = express();

// 🔧 Config
const PORT = process.env.PORT || 7000;
const MONGO_URI = process.env.MONGO_URI || "mongodb://localhost:27017/aquib";

// 🌐 Middleware
app.use(cors());
app.use(express.json());

// 🔍 Debug middleware – har request console me log hogi
app.use((req, res, next) => {
  console.log("➡️", req.method, req.url);
  next();
});

// 🧵 MongoDB connect
mongoose
  .connect(MONGO_URI)
  .then(() => console.log("✅ MongoDB connected to", MONGO_URI))
  .catch((err) => console.error("Mongo error:", err.message));

// 🧩 Product model
const productSchema = new mongoose.Schema({
  name: String,
  price: Number,
  image: String,
  description: String,
});

const Product = mongoose.model("Product", productSchema);

// 🛒 Cart model – collection name EXACT "cart"
const cartSchema = new mongoose.Schema(
  {
    productId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: "Product",
      required: true,
    },
    name: String,
    price: Number,
    image: String,
    description: String,
    addedAt: {
      type: Date,
      default: Date.now,
    },
  },
  {
    collection: "cart", // 👈 MongoDB collection name = cart
  }
);

const Cart = mongoose.model("Cart", cartSchema);

// ✅ Health route
app.get("/", (req, res) => {
  res.send("Backend HOME from server.js ✅");
});

// 📦 Get all products
app.get("/api/products", async (req, res) => {
  try {
    const all = await Product.find({});
    res.json(all);
  } catch (err) {
    console.error("Fetch error:", err.message);
    res.status(500).json({ message: "Server error getting products" });
  }
});

// 🌱 Seed products
app.get("/api/products/seed", async (req, res) => {
  try {
    await Product.deleteMany({});

    const sampleProducts = [
      {
        name: "Blue T-shirt",
        price: 499,
        image: "https://via.placeholder.com/200x200?text=Blue+T-shirt",
        description: "Comfortable cotton T-shirt.",
      },
      {
        name: "Black Jeans",
        price: 999,
        image: "https://via.placeholder.com/200x200?text=Black+Jeans",
        description: "Slim fit denim jeans.",
      },
      {
        name: "Sports Shoes",
        price: 1499,
        image: "https://via.placeholder.com/200x200?text=Sports+Shoes",
        description: "Perfect for running and workouts.",
      },
    ];

    const created = await Product.insertMany(sampleProducts);
    res.json({ message: "Seeded ✅", products: created });
  } catch (err) {
    console.error("Seed error:", err.message);
    res.status(500).json({ message: "Server error in seed" });
  }
});

// ➕ Create product (React form se)
app.post("/api/products", async (req, res) => {
  try {
    console.log("🧾 Create product body:", req.body);
    const { name, price, image, description } = req.body;

    if (!name || !price || !description) {
      return res
        .status(400)
        .json({ message: "name, price, description required" });
    }

    const product = new Product({
      name,
      price,
      image: image || "",
      description,
    });

    const saved = await product.save();
    res.status(201).json(saved);
  } catch (err) {
    console.error("Create product error:", err.message);
    res.status(500).json({ message: "Server error creating product" });
  }
});

// 🛒 ADD TO CART – clicked product ko "cart" collection me daalo
app.post("/api/cart", async (req, res) => {
  try {
    console.log("🛒 Add to cart body:", req.body);
    const { productId } = req.body;

    if (!productId) {
      return res.status(400).json({ message: "productId required" });
    }

    // 1) pehle product fetch karo
    const product = await Product.findById(productId);
    if (!product) {
      return res.status(404).json({ message: "Product not found" });
    }

    // 2) ab cart collection me product ka snapshot save karo
    const cartItem = new Cart({
      productId: product._id,
      name: product.name,
      price: product.price,
      image: product.image,
      description: product.description,
    });

    const saved = await cartItem.save();

    res.status(201).json({
      message: "Added to cart successfully",
      cartItem: saved,
    });
  } catch (err) {
    console.error("Add to cart error:", err.message);
    res.status(500).json({ message: "Server error adding to cart" });
  }
});

// 🚀 Start server
app.listen(PORT, () => {
  console.log(`🚀 Backend running on http://localhost:${PORT}`);
});
