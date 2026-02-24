import User from "../models/user.js";
import { asyncHandler } from "../utils/asyncHandler.js";

export const me = asyncHandler(async (req, res) => {
  const userDoc = await User.findById(req.auth.userId);
  if (!userDoc) return res.status(404).json({ error: { message: "User not found" } });
  res.status(200).json({ user: { id: String(userDoc._id), username: userDoc.username } });
});

