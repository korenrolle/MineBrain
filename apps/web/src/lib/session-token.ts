import { jwtVerify, SignJWT, type JWTPayload } from "jose";

const AUTH_SECRET = process.env.AUTH_SECRET || "minebrain-dev-secret-change-in-production";
const JWT_SECRET = new TextEncoder().encode(AUTH_SECRET);

export const COOKIE_NAME = "minebrain-session";

export interface SessionUser {
  userId: string;
  email: string;
  role: string;
}

export async function signSessionToken(payload: SessionUser): Promise<string> {
  const jwtPayload: JWTPayload = { ...payload };
  return new SignJWT(jwtPayload)
    .setProtectedHeader({ alg: "HS256" })
    .setExpirationTime("24h")
    .sign(JWT_SECRET);
}

export async function verifySessionToken(token: string): Promise<SessionUser | null> {
  try {
    const { payload } = await jwtVerify(token, JWT_SECRET);
    return payload as unknown as SessionUser;
  } catch {
    return null;
  }
}
