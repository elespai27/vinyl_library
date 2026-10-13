require("dotenv").config();
const express = require("express");
const cors = require("cors");
const admin = require("./firebase");
const app = express();
const PORT = process.env.PORT || 3000;


const allowedOrigins = [
  "http://localhost:8100",
  "http://localhost:8080",
  "http://localhost",
  "https://localhost",
  "capacitor://localhost",
  "ionic://localhost",
  "http://192.168.1.137:8100",
  "https://vinyl-library-7b7c5.web.app",
  "https://vinyl-library-7b7c5.firebaseapp.com",
  "https://vinyllibrary.app"
];

app.use(cors({
  origin(origin, callback) {
    if (!origin || allowedOrigins.includes(origin)) {
      return callback(null, true);
    }
    return callback(new Error("Not allowed by CORS"));
  },
  credentials: true,
  methods: ["GET", "POST", "PUT", "DELETE", "OPTIONS", "PATCH"],
  allowedHeaders: ["Content-Type", "Authorization"],
}));


app.use(express.json({ limit: "2mb" }));
app.use(express.urlencoded({ limit: "2mb", extended: true }));

// Middleware to verify Firebase ID token
const authMiddleware = async (req, res, next) => {
  try {
    const token = req.headers.authorization?.split(" ")[1];

    if (!token) {
      return res.status(401).json({ message: "Token not provided" });
    }

    const decodedToken = await admin.auth().verifyIdToken(token);
    req.user = decodedToken;
    next();
  } catch (error) {
    console.error("[auth] token verification failed");
    res.status(403).json({ message: "Token invalid" });
  }
};

// Routes
const usersRouter = require("./routes/users");
const notificationsRouter = require("./routes/notifications");
const vinylsRouter = require("./routes/vinyls");
const discogsRouter = require("./controllers/discogs");
const mapsRouter = require("./routes/maps");
const storageRouter = require("./routes/storage");

app.use('/api/vinyls', authMiddleware, vinylsRouter);
app.use('/api/discogs', authMiddleware, discogsRouter);
app.use('/api/maps', authMiddleware, mapsRouter);
app.use('/api/storage', authMiddleware, storageRouter);

app.use(
  "/api/users",
  (req, res, next) => {
    if (req.method === "POST" && req.path === "/") {
      return next();
    }
    return authMiddleware(req, res, next);
  },
  usersRouter,
);

app.use("/api/notifications", authMiddleware, notificationsRouter);

// route for health check
app.get("/", (req, res) => {
  res.json({ message: "Server running" });
});

app.listen(PORT, "0.0.0.0", () => {
  console.log(`Server running on port ${PORT}`);
});

module.exports = app;
