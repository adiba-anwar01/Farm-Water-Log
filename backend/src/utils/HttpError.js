// An error that carries an HTTP status code.
// Thrown from routes/services and turned into a JSON response by the error handler in app.js.
export default class HttpError extends Error {
  constructor(status, message) {
    super(message);
    this.status = status;
  }
}
