import { Router } from "express";
import { z } from "zod";
import { requireAuth } from "../middleware/auth.js";
import { validateBody } from "../middleware/validate.js";
import {
  createPost,
  deletePost,
  getPost,
  listPosts,
  updatePost,
} from "../controllers/postController.js";

const router = Router();

const postSchema = z.object({
  title: z.string().min(1).max(200),
  summary: z.string().min(1).max(500),
  content: z.string().min(1),
});

router.get("/", listPosts);
router.get("/:id", getPost);
router.post("/", requireAuth, validateBody(postSchema), createPost);
router.put("/:id", requireAuth, validateBody(postSchema), updatePost);
router.delete("/:id", requireAuth, deletePost);

export default router;

