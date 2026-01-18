import express from "express";
import { connectDB } from "./src/config/db.js";
import syncDatabase from "./src/services/relation_table.js";
import userRoutes from "./src/routes/user.route.js";
import dotenv from "dotenv";
import cors from "cors";
import trainerRoutes from "./src/routes/trainer.route.js";

import cloudinaryConfig from "./src/config/clodinaryConfig.js";


const PORT = process.env.PORT || 5001;


const app = express();
dotenv.config();
cloudinaryConfig();

const corsOptions = {
    origin: 'http://localhost:5173', 
    methods: 'GET,POST', 
    allowedHeaders: ['Content-Type', 'Authorization'] 
};

app.use(cors(corsOptions));
// Middleware
app.use(express.json());
app.use(express.urlencoded({ extended: false }));


// Test route
app.get("/", (req, res) => {
  res.send(`Server is running on port ${PORT}`);
});

// API routes
app.use("/api", userRoutes);
app.use("/api/trainer", trainerRoutes);


const startServer = async () => {
  try {
    await connectDB(); 
    await syncDatabase(); // make sure this 
    app.listen(PORT, () => {
      console.log(`Server running on port ${PORT}`);
    });
  } catch (err) {
    console.error("Failed to start server:", err);
  }
};

startServer();
