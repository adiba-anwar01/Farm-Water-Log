// Looks up the farm from the `:id` URL parameter and attaches it as `req.farm`.
// Responds with 404 when the farm does not exist.
import { findFarmById } from "../models/farmModel.js";
import HttpError from "../utils/HttpError.js";

export default function loadFarm(req, res, next) {
  const farmId = Number(req.params.id);
  const farm = Number.isInteger(farmId) ? findFarmById(farmId) : undefined;
  if (!farm) {
    throw new HttpError(404, `Farm ${req.params.id} not found`);
  }
  req.farm = farm;
  next();
}
