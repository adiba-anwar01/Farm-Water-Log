// /farms endpoints: create, list, get one, update.
import { Router } from "express";
import loadFarm from "../middleware/loadFarm.js";
import { createFarm, findAllFarms, updateFarm } from "../models/farmModel.js";
import { validateFarm } from "../validators/farmValidator.js";

const router = Router();

router.post("/", (req, res) => {
  const farm = validateFarm(req.body);
  res.status(201).json(createFarm(farm));
});

router.get("/", (req, res) => {
  const crop = typeof req.query.crop === "string" ? req.query.crop.trim() : undefined;
  res.json(findAllFarms(crop));
});

router.get("/:id", loadFarm, (req, res) => {
  res.json(req.farm);
});

router.patch("/:id", loadFarm, (req, res) => {
  const changes = validateFarm(req.body, { partial: true });
  res.json(updateFarm(req.farm.id, changes));
});

export default router;
