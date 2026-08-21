import { SignJWT, jwtVerify } from "jose";
import { cookies } from "next/headers";
import { prisma } from "@/lib/prisma";
import type { SafeUser } from "@/types";

const AUTH_SECRET = new TextEncoder().encode(process.env.AUTH_SECRET!);
const SESSION_NAME = "session";
const MAX_AGE = 60 * 60 * 24 * 7; // 7 days

export interface JwtPayload {
  sub: string;
  email: string;
  name: string;
  role: string;
}

export async function createSession(user: {
  id: string;
  email: string;
  name: string;
  role: string;
}): Promise<string> {
  const token = await new SignJWT({
    sub: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  } as unknown as Record<string, unknown>)
    .setProtectedHeader({ alg: "HS256" })
    .setIssuedAt()
    .setExpirationTime(`${MAX_AGE}s`)
    .sign(AUTH_SECRET);

  const cookieStore = await cookies();
  cookieStore.set(SESSION_NAME, token, {
    httpOnly: true,
    sameSite: "lax",
    secure: process.env.NODE_ENV === "production",
    path: "/",
    maxAge: MAX_AGE,
  });

  return token;
}

export async function getSessionUser() {
  const cookieStore = await cookies();
  const token = cookieStore.get(SESSION_NAME)?.value;
  if (!token) return null;

  try {
    const { payload } = await jwtVerify(token, AUTH_SECRET);
    const jwtPayload = payload as unknown as JwtPayload;

    const user = await prisma.user.findUnique({
      where: { id: jwtPayload.sub },
      select: { id: true, email: true, name: true, role: true },
    });

    return user;
  } catch {
    return null;
  }
}

export type AuthResult =
  | { error: string; status: number }
  | { user: SafeUser };

// 注意：返回类型必须显式声明，推断出的 as const union 上 `in` 窄化会失效
export async function requireUser(): Promise<AuthResult> {
  const user = await getSessionUser();
  if (!user) {
    return { error: "请先登录", status: 401 };
  }
  return { user };
}

export async function requireAdmin(): Promise<AuthResult> {
  const result = await requireUser();
  if ("error" in result) return result;
  if (result.user.role !== "ADMIN") {
    return { error: "无权限访问", status: 403 };
  }
  return { user: result.user };
}

export function clearSession() {
  const cookieStore = cookies(); // This is sync in newer Next.js
  // Use then if it returns a Promise
  return Promise.resolve(cookieStore).then((store) => {
    store.set(SESSION_NAME, "", { httpOnly: true, path: "/", maxAge: 0 });
  });
}
