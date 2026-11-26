import { eq } from "drizzle-orm";
import { db } from "./index.ts";
import { postsTable } from "./schema.ts";

const maxPostId = 2_147_483_647;

export function listPosts() {
  return db.select().from(postsTable).orderBy(postsTable.id);
}

export async function createPost(text: string) {
  const [post] = await db.insert(postsTable).values({ text }).returning();
  return post;
}

export async function updatePost(id: number, text: string) {
  if (id > maxPostId) return undefined;

  const [post] = await db.update(postsTable)
    .set({ text })
    .where(eq(postsTable.id, id))
    .returning();

  return post;
}

export async function deletePost(id: number) {
  if (id > maxPostId) return undefined;

  const [post] = await db.delete(postsTable)
    .where(eq(postsTable.id, id))
    .returning();

  return post;
}
