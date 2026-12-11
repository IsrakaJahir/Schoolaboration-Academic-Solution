import type { Db } from "./client.ts";
import { quotes } from "./schema.ts";

const QUOTES = [
  ["The beautiful thing about learning is that nobody can take it away from you.", "B. B. King"],
  ["Education is not the filling of a pail, but the lighting of a fire.", "Attributed to W. B. Yeats"],
  ["Alone we can do so little; together we can do so much.", "Helen Keller"],
  ["The expert in anything was once a beginner.", "Helen Hayes"],
  ["Success is the sum of small efforts, repeated day in and day out.", "Robert Collier"],
  ["Tell me and I forget. Teach me and I remember. Involve me and I learn.", "Proverb"],
  ["Live as if you were to die tomorrow. Learn as if you were to live forever.", "Attributed to Mahatma Gandhi"],
] as const;

/** Adds the dashboard quotes if the table is empty. */
export async function seedQuotes(db: Db) {
  const existing = await db.select({ id: quotes.id }).from(quotes).limit(1);
  if (existing.length === 0) {
    await db.insert(quotes).values(QUOTES.map(([text, author]) => ({ text, author })));
  }
}
