import { Router } from "express";
import { pool } from "../lib/db";
import { requireAuth } from "../lib/auth";

const router = Router();

// GET /api/students - list students for current teacher or all for admin
router.get("/", requireAuth, async (req, res) => {
  const user = (req as any).user;
  try {
    let rows;
    if (user.role === "admin") {
      const r = await pool.query(`
        SELECT s.*, u.name as teacher_name,
          m.academic, m.participation, m.social, m.communication, m.independence, m.recorded_at
        FROM students s
        LEFT JOIN users u ON u.id = s.teacher_id
        LEFT JOIN LATERAL (
          SELECT * FROM student_metrics sm WHERE sm.student_id = s.id
          ORDER BY sm.recorded_at DESC LIMIT 1
        ) m ON true
        ORDER BY s.name
      `);
      rows = r.rows;
    } else if (user.role === "parent") {
      const r = await pool.query(`
        SELECT s.*, u.name as teacher_name,
          m.academic, m.participation, m.social, m.communication, m.independence, m.recorded_at
        FROM students s
        LEFT JOIN users u ON u.id = s.teacher_id
        JOIN parent_student ps ON ps.student_id = s.id AND ps.parent_id = $1
        LEFT JOIN LATERAL (
          SELECT * FROM student_metrics sm WHERE sm.student_id = s.id
          ORDER BY sm.recorded_at DESC LIMIT 1
        ) m ON true
        ORDER BY s.name
      `, [user.userId]);
      rows = r.rows;
    } else {
      const r = await pool.query(`
        SELECT s.*, u.name as teacher_name,
          m.academic, m.participation, m.social, m.communication, m.independence, m.recorded_at
        FROM students s
        LEFT JOIN users u ON u.id = s.teacher_id
        LEFT JOIN LATERAL (
          SELECT * FROM student_metrics sm WHERE sm.student_id = s.id
          ORDER BY sm.recorded_at DESC LIMIT 1
        ) m ON true
        WHERE s.teacher_id = $1
        ORDER BY s.name
      `, [user.userId]);
      rows = r.rows;
    }
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// GET /api/students/:id
router.get("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    const r = await pool.query(`
      SELECT s.*, u.name as teacher_name FROM students s
      LEFT JOIN users u ON u.id = s.teacher_id
      WHERE s.id = $1
    `, [id]);
    if (!r.rows[0]) { res.status(404).json({ error: "O'quvchi topilmadi" }); return; }
    res.json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// GET /api/students/:id/history
router.get("/:id/history", requireAuth, async (req, res) => {
  const { id } = req.params;
  try {
    const r = await pool.query(
      "SELECT * FROM student_metrics WHERE student_id = $1 ORDER BY recorded_at ASC",
      [id]
    );
    res.json(r.rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// POST /api/students/:id/metrics
router.post("/:id/metrics", requireAuth, async (req, res) => {
  const { id } = req.params;
  const { academic, participation, social, communication, independence, notes } = req.body;
  try {
    const r = await pool.query(
      `INSERT INTO student_metrics (student_id, academic, participation, social, communication, independence, notes)
       VALUES ($1,$2,$3,$4,$5,$6,$7) RETURNING *`,
      [id, academic, participation, social, communication, independence, notes ?? null]
    );
    res.status(201).json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// POST /api/students - create student
router.post("/", requireAuth, async (req, res) => {
  const { name, age, grade, diagnosis, teacher_id } = req.body;
  const user = (req as any).user;
  if (!["admin", "teacher"].includes(user.role)) {
    res.status(403).json({ error: "Ruxsat yo'q" }); return;
  }
  try {
    const r = await pool.query(
      "INSERT INTO students (name, age, grade, diagnosis, teacher_id) VALUES ($1,$2,$3,$4,$5) RETURNING *",
      [name, age, grade, diagnosis ?? null, teacher_id ?? user.userId]
    );
    res.status(201).json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// PUT /api/students/:id
router.put("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  const { name, age, grade, diagnosis, teacher_id } = req.body;
  try {
    const r = await pool.query(
      "UPDATE students SET name=$1,age=$2,grade=$3,diagnosis=$4,teacher_id=$5 WHERE id=$6 RETURNING *",
      [name, age, grade, diagnosis ?? null, teacher_id, id]
    );
    res.json(r.rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

// DELETE /api/students/:id
router.delete("/:id", requireAuth, async (req, res) => {
  const { id } = req.params;
  const user = (req as any).user;
  if (user.role !== "admin") { res.status(403).json({ error: "Ruxsat yo'q" }); return; }
  try {
    await pool.query("DELETE FROM students WHERE id=$1", [id]);
    res.json({ success: true });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: "Server xatosi" });
  }
});

export default router;
