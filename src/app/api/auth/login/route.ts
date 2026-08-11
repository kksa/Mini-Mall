import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { comparePassword } from "@/lib/password";
import { createSession } from "@/lib/auth";
import { loginSchema } from "@/lib/validators";
import { ok, fail } from "@/lib/api";
import { getOrCreateCartId, mergeAnonymousCartIntoUser } from "@/lib/cart";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = loginSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      if (issue.path[0]) fieldErrors[issue.path[0] as string] = issue.message;
    }
    return fail("输入校验失败", 400, fieldErrors);
  }

  const { email, password } = parsed.data;

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user) {
    return fail("邮箱或密码错误", 401);
  }

  const valid = await comparePassword(password, user.passwordHash);
  if (!valid) {
    return fail("邮箱或密码错误", 401);
  }

  // Merge anonymous cart
  try {
    const sessionId = await getOrCreateCartId();
    await mergeAnonymousCartIntoUser(sessionId, user.id);
  } catch {
    // Cart merge is not critical
  }

  await createSession({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });

  return ok({
    id: user.id,
    email: user.email,
    name: user.name,
    role: user.role,
  });
}
