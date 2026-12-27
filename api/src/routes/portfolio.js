import { Router } from "express";
import { flags } from "../flags.js";
import { profile } from "../data/profile.js";
import { projects } from "../data/projects.js";
import { skills, devsecops } from "../data/skills.js";

const router = Router();
router.get("/profile", (req, res) => res.json(profile));
router.get("/projects", async (req, res) => {
  const badge = await flags.getBooleanValue("new-projects-view", false);
  res.json(badge ? projects.map((p) => ({ ...p, badge: "nouveau" })) : projects);
});
router.get("/skills", (req, res) => res.json({ skills, devsecops }));

export default router;
