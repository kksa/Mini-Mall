import { NextRequest } from "next/server";
import { prisma } from "@/lib/prisma";
import { hashPassword } from "@/lib/password";
import { createSession } from "@/lib/auth";
import { getOrCreateCartId, mergeAnonymousCartIntoUser } from "@/lib/cart";
import { registerSchema } from "@/lib/validators";
import { ok, fail } from "@/lib/api";

export async function POST(req: NextRequest) {
  const body = await req.json();
  const parsed = registerSchema.safeParse(body);
  if (!parsed.success) {
    const fieldErrors: Record<string, string> = {};
    for (const issue of parsed.error.issues) {
      if (issue.path[0]) fieldErrors[issue.path[0] as string] = issue.message;
    }
    return fail("输入校验失败", 400, fieldErrors);
  }

  const { email, password, name } = parsed.data;

  const existing = await prisma.user.findUnique({ where: { email } });
  if (existing) {
    return fail("该邮箱已被注册", 409, { email: "该邮箱已被注册" });
  }

  const passwordHash = await hashPassword(password);
  const user = await prisma.user.create({
    data: { email, passwordHash, name },
  });

  // Merge anonymous cart, same as login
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
