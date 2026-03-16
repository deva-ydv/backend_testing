require("dotenv").config();
const express = require("express");
const cookieParser = require("cookie-parser");
const router = require("./routes/userRoutes");

const app = express();

app.use(express.json());
app.use(cookieParser());

app.use("/api", router);

app.get("/", (req, res) => {
  res.send("Server is live 🚀");
});

module.exports = app;