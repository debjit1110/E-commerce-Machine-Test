const express = require("express");
const authRoutes = require("./routes/authRoutes");
const app = express();
const cookieParser = require('cookie-parser');


// Middlewares
app.use(express.json());
app.use(cookieParser());


// Use all routes here
app.use("/api/auth", authRoutes);



app.get("/", (req, res) => {
  res.send("E-commerce Auth API is running...");
});


module.exports = app;
