require("dotenv").config();

const path = require("path");
const express = require("express");
const helmet = require("helmet");
const cors = require("cors");
const rateLimit = require("express-rate-limit");

const authRoutes = require("./data/src/routes/auth.routes");
const transactionRoutes = require("./data/src/routes/transactions.routes");
const budgetRoutes = require("./data/src/routes/budgets.routes");
const recurringRoutes = require("./data/src/routes/recurring.routes");
const { notFound, errorHandler } = require("./data/src/middleware/errorHandler");

const app = express();
const port = Number(process.env.PORT) || 4000;

if (!process.env.JWT_SECRET || process.env.JWT_SECRET === "replace_this_with_a_long_random_string") {
  console.error("JWT_SECRET must be set to a strong random value before starting the server.");
  process.exit(1);
}

app.disable("x-powered-by");
app.use(helmet());
app.use(express.json({ limit: "1mb" }));

const allowedOrigins = (process.env.CORS_ORIGIN || "http://localhost:5500,http://127.0.0.1:5500")
  .split(",")
  .map(origin => origin.trim())
  .filter(Boolean);

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) return callback(null, true);
    callback(new Error("Origin is not allowed by CORS."));
  },
}));

app.use("/api", rateLimit({
  windowMs: 15 * 60 * 1000,
  max: Number(process.env.API_RATE_LIMIT_MAX) || 300,
  standardHeaders: true,
  legacyHeaders: false,
}));

app.get("/api/health", (req, res) => {
  res.json({ status: "ok", timestamp: new Date().toISOString() });
});

app.use("/api/auth", authRoutes);
app.use("/api/transactions", transactionRoutes);
app.use("/api/budgets", budgetRoutes);
app.use("/api/recurring", recurringRoutes);

if (process.env.NODE_ENV === "production") {
  const repoDir = path.resolve(__dirname, "..");
  app.use(express.static(repoDir, {
    index: "index.html",
  }));
  app.get("/", (req, res) => res.sendFile(path.join(repoDir, "index.html")));
}

app.use(notFound);
app.use(errorHandler);

app.listen(port, () => {
  console.log(`Smart Finance API listening on http://localhost:${port}`);
});
