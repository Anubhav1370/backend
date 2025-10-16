const express = require("express");
const path = require('path');
const fs = require('fs');
const cors = require('cors');
const routes = require("./routes/web");
const connectDB = require("./db/db");
require('dotenv').config();
const app = express();

// Middleware
app.use(cors({
  origin: 'http://localhost:3000', // React app URL
  credentials: true
}));
app.use(express.json());

// Ensure uploads folder exists
const uploadsDir = path.join(__dirname, 'uploads');
if (!fs.existsSync(uploadsDir)) {
	fs.mkdirSync(uploadsDir, { recursive: true });
}
app.use('/uploads', express.static(uploadsDir));

// Connect to DB
connectDB();

// Health endpoint
app.get('/health', (req, res) => res.json({ status: 'ok' }));

// API Routes
app.use("/api", routes);

// Start server
const PORT = process.env.PORT || 5000;
app.listen(PORT, () => console.log(`🚀 Server running on http://localhost:${PORT}`));
