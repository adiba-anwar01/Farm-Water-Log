// Entry point: starts the HTTP server.
import app from "./app.js";

const PORT = process.env.PORT || 8000;

app.listen(PORT, () => {
  console.log(`Farm Water Log API running on http://localhost:${PORT}`);
});
