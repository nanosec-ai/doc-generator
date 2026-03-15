import { Router, Request, Response } from "express";

interface User {
  id: string;
  name: string;
  email: string;
  createdAt: Date;
}

interface CreateUserBody {
  name: string;
  email: string;
}

interface ErrorResponse {
  error: string;
  message: string;
}

const router = Router();

// GET /users - List all users with optional pagination
router.get("/users", async (req: Request, res: Response<User[] | ErrorResponse>) => {
  try {
    const limit = parseInt(req.query.limit as string) || 50;
    const offset = parseInt(req.query.offset as string) || 0;
    const users = await db.users.findMany({ take: limit, skip: offset });
    res.json(users);
  } catch (err) {
    res.status(500).json({ error: "INTERNAL_ERROR", message: "Failed to fetch users" });
  }
});

// POST /users - Create a new user
router.post("/users", async (req: Request<{}, User | ErrorResponse, CreateUserBody>, res: Response) => {
  try {
    const { name, email } = req.body;
    if (!name || !email) {
      return res.status(400).json({ error: "VALIDATION_ERROR", message: "Name and email are required" });
    }
    if (!email.includes("@")) {
      return res.status(400).json({ error: "VALIDATION_ERROR", message: "Invalid email format" });
    }
    const existing = await db.users.findUnique({ where: { email } });
    if (existing) {
      return res.status(409).json({ error: "CONFLICT", message: "Email already registered" });
    }
    const user = await db.users.create({ data: { name, email } });
    res.status(201).json(user);
  } catch (err) {
    res.status(500).json({ error: "INTERNAL_ERROR", message: "Failed to create user" });
  }
});

// DELETE /users/:id - Delete a user by ID
router.delete("/users/:id", async (req: Request<{ id: string }>, res: Response<void | ErrorResponse>) => {
  try {
    const { id } = req.params;
    const user = await db.users.findUnique({ where: { id } });
    if (!user) {
      return res.status(404).json({ error: "NOT_FOUND", message: "User not found" });
    }
    await db.users.delete({ where: { id } });
    res.status(204).send();
  } catch (err) {
    res.status(500).json({ error: "INTERNAL_ERROR", message: "Failed to delete user" });
  }
});

export default router;
