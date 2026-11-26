import { db, pool } from "./src/db/index.ts";
import { postsTable } from "./src/db/schema.ts";

try {
  await db.transaction(async (tx) => {
    await tx.insert(postsTable).values({ text: "Transaction post 1" });

    if (process.argv.includes("--fail")) {
      throw new Error("Demo error after the first insert");
    }

    await tx.insert(postsTable).values({ text: "Transaction post 2" });
  });

  console.log("Both posts were saved.");
} catch (error) {
  console.error(error);
  process.exitCode = 1;
} finally {
  await pool.end();
}
