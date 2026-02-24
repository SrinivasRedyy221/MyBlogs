import Post from "../models/post.js";
import { ApiError } from "../utils/ApiError.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const listPosts = asyncHandler(async (req, res) => {
  const postDocs = await Post.find()
    .populate("author", ["username"])
    .sort({ createdAt: -1 })
    .limit(20);
  res.status(200).json(postDocs);
});

export const getPost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const postDoc = await Post.findById(id).populate("author", ["username"]);
  if (!postDoc) throw new ApiError(404, "Post not found", { code: "POST_NOT_FOUND" });
  res.status(200).json(postDoc);
});

export const createPost = asyncHandler(async (req, res) => {
  const { title, summary, content } = req.body;
  const postDoc = await Post.create({
    title,
    summary,
    content,
    author: req.auth.userId,
  });
  res.status(201).json(postDoc);
});

export const updatePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const { title, summary, content } = req.body;

  const postDoc = await Post.findById(id);
  if (!postDoc) throw new ApiError(404, "Post not found", { code: "POST_NOT_FOUND" });

  if (String(postDoc.author) !== String(req.auth.userId)) {
    throw new ApiError(403, "Forbidden", { code: "NOT_AUTHOR" });
  }

  postDoc.title = title;
  postDoc.summary = summary;
  postDoc.content = content;
  await postDoc.save();

  res.status(200).json(postDoc);
});

export const deletePost = asyncHandler(async (req, res) => {
  const { id } = req.params;
  const postDoc = await Post.findById(id);
  if (!postDoc) throw new ApiError(404, "Post not found", { code: "POST_NOT_FOUND" });

  if (String(postDoc.author) !== String(req.auth.userId)) {
    throw new ApiError(403, "Forbidden", { code: "NOT_AUTHOR" });
  }

  await Post.findByIdAndDelete(id);
  res.status(204).send();
});

