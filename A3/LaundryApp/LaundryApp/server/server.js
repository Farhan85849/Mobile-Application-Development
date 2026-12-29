const express = require("express");
const cors = require("cors");
require("dotenv").config();

const connectDB = require("./database/db");
const Service = require("./models/Service");

const serviceRoutes = require("./routes/serviceRoutes");
const orderRoutes = require("./routes/orderRoutes");
const complaintRoutes = require("./routes/complaintRoutes");

const app = express();

app.use(cors());
app.use(express.json());

// Ensure database connection middleware for serverless (Vercel) & traditional (Railway)
app.use(async (req, res, next) => {
  try {
    await connectDB();
    next();
  } catch (err) {
    console.error("Database connection error in request:", err);
    res.status(500).json({ message: "Database connection failed", error: err.message });
  }
});

app.get("/", (req, res) => {
  res.json({
    message: "Fahim Laundry API is running",
    status: "OK",
  });
});

app.get("/api/health", (req, res) => {
  res.json({ status: "OK", timestamp: new Date().toISOString() });
});

app.use("/api/services", serviceRoutes);
app.use("/api/orders", orderRoutes);
app.use("/api/complaints", complaintRoutes);

// Seed default services once if empty
let isSeeded = false;
async function seedServices() {
  if (isSeeded) return;
  try {
    const count = await Service.countDocuments();
    if (count === 0) {
      await Service.insertMany([
        {
          name: "Dry Cleaning",
          description: "Professional cleaning for delicate garments.",
          icon: "dry-cleaning",
          price: 250,
          unit: "per item",
        },
        {
          name: "Regular Laundry",
          description: "Washing for everyday clothes.",
          icon: "regular-laundry",
          price: 150,
          unit: "per item",
        },
        {
          name: "Curtain Cleaning",
          description: "Careful cleaning for household curtains.",
          icon: "curtains",
          price: 500,
          unit: "per item",
        },
        {
          name: "Ironing",
          description: "Professional ironing service.",
          icon: "ironing",
          price: 100,
          unit: "per item",
        },
        {
          name: "Special Garments",
          description: "Extra care for delicate clothing.",
          icon: "special-garments",
          price: 300,
          unit: "per item",
        },
      ]);
      console.log("Demo services added to database");
    }
    isSeeded = true;
  } catch (e) {
    console.error("Seeding error:", e.message);
  }
}

const PORT = process.env.PORT || 5000;

// Only start standalone HTTP server when executed directly (Railway, Docker, Local node)
if (require.main === module || !process.env.VERCEL) {
  connectDB()
    .then(async () => {
      await seedServices();
      app.listen(PORT, "0.0.0.0", () => {
        console.log(`Fahim Laundry API running on port ${PORT}`);
      });
    })
    .catch((err) => {
      console.error("Server startup failed:", err.message);
    });
}

// Export express app for Vercel serverless functions
module.exports = app;
