import { integer, pgTable, text } from "drizzle-orm/pg-core";

export const postsTable = pgTable("posts", {
  id: integer("id").generatedAlwaysAsIdentity().primaryKey(),
  text: text("text").notNull(),
});
