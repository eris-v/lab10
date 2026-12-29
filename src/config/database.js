const dns = require("node:dns");
const mongoose = require("mongoose");

const connectDatabase = async () => {
  const uri = process.env.MONGO_URI || process.env.MONGODB_URI || process.env.MONGO_URL;

  if (!uri) {
    console.warn("MONGO_URI is not set. Running API without database connection.");
    return;
  }

  // Help Windows/local networks resolve mongodb+srv SRV records cleanly
  if (uri.startsWith("mongodb+srv://")) {
    try {
      dns.setServers(["8.8.8.8", "1.1.1.1"]);
    } catch (_) {
      // Ignore if custom DNS servers cannot be set in restricted environments
    }
  }

  try {
    const conn = await mongoose.connect(uri);
    console.log(`MongoDB connected: ${conn.connection.host} (db: ${conn.connection.name})`);
  } catch (err) {
    console.error("MongoDB connection failed:", err.message);
  }
};

module.exports = connectDatabase;
