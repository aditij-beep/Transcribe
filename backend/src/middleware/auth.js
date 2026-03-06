import { verifyAuthToken } from "../auth.js";

export function requireAuth(req, res, next) {
  const authHeader = req.headers.authorization || "";
  const [, token] = authHeader.split(" ");

  if (!token) {
    return res.status(401).json({ message: "Authorization token missing." });
  }

  try {
    const payload = verifyAuthToken(token);
    req.user = payload;
    return next();
  } catch (err) {
    // eslint-disable-next-line no-console
    console.error("Auth middleware error", err);
    return res.status(401).json({ message: "Invalid or expired token." });
  }
}

