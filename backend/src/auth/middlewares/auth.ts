// middlewares/auth.ts
import { Request, Response, NextFunction } from "express";
import { verifyToken } from "../utils/jwt";

type DecodedToken = {
  userId?: string;
  role?: string;
};

const extractTokenCandidates = (req: Request & { cookies?: any }): string[] => {
  const candidates: string[] = [];

  // Primary parsed cookie token
  const parsedToken = req.cookies?.token;
  if (typeof parsedToken === "string" && parsedToken.length > 0) {
    candidates.push(parsedToken);
  }

  // Raw header fallback for duplicate token cookies with different paths
  const rawCookieHeader = req.headers.cookie;
  if (typeof rawCookieHeader === "string" && rawCookieHeader.length > 0) {
    const fromHeader = rawCookieHeader
      .split(";")
      .map((part) => part.trim())
      .filter((part) => part.startsWith("token="))
      .map((part) => decodeURIComponent(part.slice("token=".length)))
      .filter((token) => token.length > 0);

    for (const token of fromHeader) {
      if (!candidates.includes(token)) {
        candidates.push(token);
      }
    }
  }

  return candidates;
};

export const requireAuth = (roles: string[] = []) => {
  return (req: Request & { user?: any }, res: Response, next: NextFunction) => {
    const authDebug = process.env.AUTH_DEBUG === "true";
    const tokenCandidates = extractTokenCandidates(req);

    if (authDebug) {
      console.log("[AUTH DEBUG] Incoming request", {
        method: req.method,
        path: req.originalUrl,
        hasToken: tokenCandidates.length > 0,
        tokenCandidates: tokenCandidates.length,
        requiredRoles: roles,
      });
    }

    if (tokenCandidates.length === 0) {
      if (authDebug) {
        console.log("[AUTH DEBUG] Missing token", {
          path: req.originalUrl,
        });
      }
      return res.status(401).json({ error: "Unauthorized" });
    }

    try {
      const verified: Array<{ token: string; decoded: DecodedToken }> = [];
      for (const token of tokenCandidates) {
        try {
          const decoded = verifyToken(token) as DecodedToken;
          verified.push({ token, decoded });
        } catch {
          // Ignore invalid token candidates and continue
        }
      }

      if (verified.length === 0) {
        if (authDebug) {
          console.log("[AUTH DEBUG] No valid token candidates", {
            path: req.originalUrl,
          });
        }
        return res.status(401).json({ error: "Invalid token" });
      }

      const selected = roles.length
        ? verified.find(({ decoded }) => decoded?.role && roles.includes(decoded.role))
        : verified[0];

      if (!selected) {
        if (authDebug) {
          console.log("[AUTH DEBUG] Forbidden role mismatch", {
            path: req.originalUrl,
            decodedRoles: verified.map(({ decoded }) => decoded?.role || "unknown"),
            requiredRoles: roles,
          });
        }
        return res.status(403).json({ error: "Forbidden" });
      }

      req.user = selected.decoded;

      if (authDebug) {
        console.log("[AUTH DEBUG] Decoded token", {
          path: req.originalUrl,
          userId: selected.decoded?.userId,
          role: selected.decoded?.role,
        });
      }

      next();
    } catch (err) {
      if (authDebug) {
        console.log("[AUTH DEBUG] Invalid token", {
          path: req.originalUrl,
          error: err instanceof Error ? err.message : String(err),
        });
      }
      return res.status(401).json({ error: "Invalid token" });
    }
  };
};
