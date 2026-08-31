"use server";

import { db } from "@/lib/db";
import { users, themeEnum } from "@/lib/db/schema";
import { auth } from "@/lib/auth";
import { eq } from "drizzle-orm";
import { revalidatePath } from "next/cache";

export type ActionState = { error?: string; success?: boolean };

const VALID_THEMES = themeEnum.enumValues;

export async function updateUserTheme(theme: string): Promise<ActionState> {
  const session = await auth();
  if (!session?.user) return { error: "Unauthorized." };

  if (!VALID_THEMES.includes(theme as (typeof VALID_THEMES)[number])) {
    return { error: "Tema tidak valid." };
  }

  await db
    .update(users)
    .set({ theme: theme as (typeof VALID_THEMES)[number], updatedAt: new Date() })
    .where(eq(users.id, (session.user as any).id));

  revalidatePath("/account");
  revalidatePath("/", "layout");
  return { success: true };
}
