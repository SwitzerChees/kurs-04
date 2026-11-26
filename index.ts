import express, { type ErrorRequestHandler } from "express";
import { createPost, deletePost, listPosts, updatePost } from "./src/db/posts.ts";
import { trimText } from "./text.ts";

function validateText(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const text = trimText(value);
  if (text.length < 1 || text.length > 280) {
    return null;
  }

  return text;
}

class SavedResponse {
  readonly post;

  constructor(readonly key: string, readonly text: string) {
    this.post = createPost(text);
  }
}

const app = express();
const posts = express.Router();
const savedResponses: SavedResponse[] = [];

app.use(express.json());
app.use("/posts", posts);

posts.get("/", async (_req, res) => {
  res.json(await listPosts());
});

posts.post("/", async (req, res) => {
  const text = validateText(req.body?.text);
  if (text === null) {
    res.status(400).json({ error: "Text must be a string with 1–280 characters" });
    return;
  }

  const key = req.get("Idempotency-Key");
  if (!key) {
    res.status(201).json(await createPost(text));
    return;
  }

  const saved = savedResponses.find((response) => response.key === key);
  if (saved) {
    if (saved.text !== text) {
      res.status(409).json({ error: "Idempotency key already used with different text" });
    } else {
      res.status(201).json(await saved.post);
    }
    return;
  }

  // Store the pending insert so that concurrent retries use the same result.
  const response = new SavedResponse(key, text);
  savedResponses.push(response);

  try {
    res.status(201).json(await response.post);
  } catch (error) {
    savedResponses.splice(savedResponses.indexOf(response), 1);
    throw error;
  }
});

posts.put("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const text = validateText(req.body?.text);
  if (text === null) {
    res.status(400).json({ error: "Text must be a string with 1–280 characters" });
    return;
  }

  const post = await updatePost(id, text);
  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  res.json(post);
});

posts.delete("/:id", async (req, res) => {
  const id = Number(req.params.id);
  if (!Number.isInteger(id) || id <= 0) {
    res.status(400).json({ error: "Invalid ID" });
    return;
  }

  const post = await deletePost(id);
  if (!post) {
    res.status(404).json({ error: "Post not found" });
    return;
  }

  res.status(204).end();
});

const handleDatabaseError: ErrorRequestHandler = (error: unknown, _req, res, _next) => {
  console.error(error);
  res.status(500).json({ error: "Internal server error" });
};

posts.use(handleDatabaseError);

const port = Number(process.env.PORT ?? 3000);
app.listen(port, () => console.log(`http://localhost:${port}`));
