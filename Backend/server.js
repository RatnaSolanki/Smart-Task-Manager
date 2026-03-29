require("dotenv").config();
const express = require("express");
const http = require("http");
const cors = require("cors");
const helmet = require("helmet");
const morgan = require("morgan");
const rateLimit = require("express-rate-limit");
const swaggerUi = require("swagger-ui-express");
const swaggerJsdoc = require("swagger-jsdoc");

const connectDB = require("./src/config/database");
const socketService = require("./src/services/socketService");
const { notFound, errorHandler } = require("./src/middlewares/errorHandler");
const logger = require("./src/utils/logger");

const app = express();
const server = http.createServer(app);

// Init socket
socketService.init(server);

// Security
app.use(helmet());
app.use(cors({
  origin: process.env.CLIENT_URL || "http://localhost:5173",
  credentials: true,
}));

// Rate limiting
const limiter = rateLimit({
  windowMs: +process.env.RATE_LIMIT_WINDOW_MS || 900000,
  max: +process.env.RATE_LIMIT_MAX || 100,
  standardHeaders: true, legacyHeaders: false,
  message: { success: false, message: "Too many requests" },
});
app.use("/api", limiter);
app.use("/api/v1/auth/login", rateLimit({ windowMs: 900000, max: 10 }));

// Body parsing
app.use(express.json({ limit: "10kb" }));
app.use(express.urlencoded({ extended: true }));

// Logging
if (process.env.NODE_ENV !== "test")
  app.use(morgan("combined", { stream: { write: (m) => logger.info(m.trim()) } }));

// Swagger
const swaggerSpec = swaggerJsdoc({
  definition: {
    openapi: "3.0.0",
    info: { title: "TaskFlow API", version: "1.0.0" },
    servers: [{ url: "http://localhost:5000" }],
    components: {
      securitySchemes: {
        bearerAuth: { type: "http", scheme: "bearer", bearerFormat: "JWT" },
      },
    },
    security: [{ bearerAuth: [] }],
  },
  apis: ["./src/routes/*.js"],
});
app.use("/api-docs", swaggerUi.serve, swaggerUi.setup(swaggerSpec));

// Health
app.get("/health", (_, res) =>
  res.json({ success: true, status: "healthy", uptime: process.uptime() })
);

// Routes — versioned
app.use("/api/v1/auth",  require("./src/routes/authRoutes"));
app.use("/api/v1/tasks", require("./src/routes/taskRoutes"));
app.use("/api/v1/users", require("./src/routes/userRoutes"));

// Error handling
app.use(notFound);
app.use(errorHandler);

// Start
const PORT = process.env.PORT || 5000;
connectDB().then(() => {
  server.listen(PORT, () => {
    logger.info(`Server → http://localhost:${PORT}`);
    logger.info(`Swagger → http://localhost:${PORT}/api-docs`);
  });
});

module.exports = app;