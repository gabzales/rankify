/**
 * Promotes an existing user to the "admin" role.
 * Usage: npx tsx scripts/make-admin.ts your@email.com
 */
import { db } from "../lib/db";
import { users } from "../lib/db/schema";
import { eq } from "drizzle-orm";

async function main() {
  const email = process.argv[2];
  if (!email) {
    console.error("Usage: npx tsx scripts/make-admin.ts your@email.com");
    process.exit(1);
  }

  const [updated] = await db
    .update(users)
    .set({ role: "admin" })
    .where(eq(users.email, email))
    .returning({ id: users.id, username: users.username, email: users.email });

  if (!updated) {
    console.error(`Tidak ada user dengan email "${email}". Daftar dulu lewat /register.`);
    process.exit(1);
  }

  console.log(`OK: ${updated.username} (${updated.email}) sekarang admin.`);
}

main();
