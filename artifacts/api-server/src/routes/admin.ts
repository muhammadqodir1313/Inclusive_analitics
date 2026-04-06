import { Router } from "express";
import bcrypt from "bcryptjs";
import { pool } from "../lib/db";
import { requireAdmin } from "../lib/auth";

const router = Router();

// GET /api/admin/stats
router.get("/stats", requireAdmin, async (_req, res) => {
  try {
    const [usersR, studentsR, metricsR] = await Promise.all([
      pool.query("SELECT COUNT(*) as total, role FROM users GROUP BY role"),
      pool.query("SELECT COUNT(*) as total FROM students"),
      pool.query("SELECT COUNT(*) as total FROM student_metrics"),
    ]);
    const usersByRole: Record<string, number> = {};
    for (const row of usersR.rows) usersByRole[row.role] = parseInt(row.total);
    res.json({
      users: { total: usersR.rows.reduce((a, r) => a + parseInt(r.total), 0), byRole: usersByRole },
      students: { total: parseInt(studentsR.rows[0].total) },
      metrics: { total: parseInt(metricsR.rows[0].total) },
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// GET /api/admin/users
router.get("/users", requireAdmin, async (_req, res) => {
  try {
    const r = await pool.query(
      "SELECT id, email, name, role, created_at FROM users ORDER BY created_at DESC"
    );
    res.json(r.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// POST /api/admin/users
router.post("/users", requireAdmin, async (req, res) => {
  const { email, name, role, password } = req.body;
  if (!email || !name || !role || !password) {
    res.status(400).json({ error: "Barcha maydonlar to'ldirilishi kerak" });
    return;
  }
  try {
    const hash = await bcrypt.hash(password, 10);
    const r = await pool.query(
      "INSERT INTO users (email, name, role, password_hash) VALUES ($1,$2,$3,$4) RETURNING id, email, name, role, created_at",
      [email.toLowerCase().trim(), name, role, hash]
    );
    res.status(201).json(r.rows[0]);
  } catch (err: any) {
    if (err.code === "23505") { res.status(409).json({ error: "Bu email allaqachon mavjud" }); return; }
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// PUT /api/admin/users/:id
router.put("/users/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  const { name, role, password } = req.body;
  try {
    if (password) {
      const hash = await bcrypt.hash(password, 10);
      await pool.query("UPDATE users SET name=$1, role=$2, password_hash=$3 WHERE id=$4", [name, role, hash, id]);
    } else {
      await pool.query("UPDATE users SET name=$1, role=$2 WHERE id=$3", [name, role, id]);
    }
    const r = await pool.query("SELECT id, email, name, role, created_at FROM users WHERE id=$1", [id]);
    res.json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// DELETE /api/admin/users/:id
router.delete("/users/:id", requireAdmin, async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query("DELETE FROM users WHERE id=$1", [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// GET /api/admin/students - all students with full info
router.get("/students", requireAdmin, async (_req, res) => {
  try {
    const r = await pool.query(`
      SELECT s.*, u.name as teacher_name,
        COALESCE(json_agg(
          json_build_object('recorded_at', m.recorded_at, 'academic', m.academic,
            'participation', m.participation, 'social', m.social,
            'communication', m.communication, 'independence', m.independence)
          ORDER BY m.recorded_at
        ) FILTER (WHERE m.id IS NOT NULL), '[]') as history
      FROM students s
      LEFT JOIN users u ON u.id = s.teacher_id
      LEFT JOIN student_metrics m ON m.student_id = s.id
      GROUP BY s.id, u.name
      ORDER BY s.name
    `);
    res.json(r.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

export default router;
