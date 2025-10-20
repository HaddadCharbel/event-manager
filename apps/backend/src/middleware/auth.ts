import { Request, Response, NextFunction } from "express";
import jwt from "jsonwebtoken";
import { getEnv } from "../env";

export interface AuthPayload {
  userId: string;
}

export function authMiddleware(req: Request, res: Response, next: NextFunction) {
  const header = req.headers["authorization"];
  if (!header) return res.status(401).json({ error: "Missing authorization" });
  const token = header.replace(/^Bearer\s+/i, "");
  try {
    const env = getEnv();
    const payload = jwt.verify(token, env.JWT_SECRET) as AuthPayload;
    (req as any).auth = payload;
    return next();
  } catch (err) {
    return res.status(401).json({ error: "Invalid token" });
  }
}
