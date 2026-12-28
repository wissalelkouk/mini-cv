import { Router } from "express";
import { createRemoteJWKSet, jwtVerify } from "jose";
import rateLimit from "express-rate-limit";

const authLimiter = rateLimit({ windowMs: 60_000, limit: 30, standardHeaders: true, legacyHeaders: false });

let jwks;
export const requireRole = (role) => async (req, res, next) => {
  const { OIDC_ISSUER, OIDC_JWKS_URI, OIDC_AUDIENCE = "portfolio-api" } = process.env;
  if (!OIDC_ISSUER || !OIDC_JWKS_URI) return res.status(503).json({ error: "authentification non configurée" });

  const [scheme, token] = (req.headers.authorization || "").split(" ");
  if (scheme !== "Bearer" || !token) return res.status(401).json({ error: "token manquant" });

  let payload;
  try {
    jwks ??= createRemoteJWKSet(new URL(OIDC_JWKS_URI));
    ({ payload } = await jwtVerify(token, jwks, {
      issuer: OIDC_ISSUER, audience: OIDC_AUDIENCE, algorithms: ["RS256"],
    }));
  } catch {
    return res.status(401).json({ error: "token invalide ou expiré" });
  }
  if (!payload.realm_access?.roles?.includes(role))
    return res.status(403).json({ error: `rôle requis : ${role}` });
  req.user = payload;
  next();
};

export const authRouter = Router();
authRouter.get("/me", authLimiter, requireRole("user"), (req, res) =>
  res.json({ user: req.user.preferred_username, roles: req.user.realm_access.roles }));
authRouter.delete("/admin/cache", authLimiter, requireRole("admin"), (req, res) => res.json({ purged: true }));
