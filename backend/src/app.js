// Sets up the Express app: middleware, routes and one place that turns errors into JSON.
import cors from "cors";
import express from "express";
import farmRoutes from "./routes/farmRoutes.js";
import readingRoutes from "./routes/readingRoutes.js";

const app = express();

app.use(cors()); // the React dev server runs on a different port
app.use(express.json());

app.use("/farms", farmRoutes);
app.use("/farms/:id", readingRoutes);

// Anything that didn't match a route above.
app.use((req, res) => {
  res.status(404).json({ error: `Route ${req.method} ${req.path} not found` });
});

// Every error ends up here and is sent back as { "error": "message" }.
// Express only treats a middleware as an error handler if it takes four arguments,
// so `next` has to stay even though it isn't used.
app.use((err, req, res, next) => {
  const status = err.name === "MulterError" ? 400 : err.status || 500;

  if (status >= 500) {
    console.error(err);
    return res.status(500).json({ error: "Something went wrong on the server" });
  }

  const message =
    err.type === "entity.parse.failed" ? "Request body is not valid JSON" : err.message;
  res.status(status).json({ error: message });
});

export default app;
