require("dotenv").config();
const express = require("express");
const { Pool } = require("pg");
const app = express();
app.use(express.json());
const port = 3000;
const pool = new Pool({
  user: process.env.DB_USER,
  password: process.env.DB_PASSWORD,
  host: process.env.DB_HOST,
  database: process.env.DB_NAME,
  port: process.env.DB_PORT,
});
pool
  .query(
    `
CREATE TABLE IF NOT EXISTS artisans (
  id SERIAL PRIMARY KEY,
  name VARCHAR(255) NOT NULL,
  profession VARCHAR(255) NOT NULL,
  phone VARCHAR(20),
  rating NUMERIC DEFAULT 0
);
`
  )
  .catch(console.error);
app.post("/artisans", async (req, res) => {
  const { name, profession, phone, rating } = req.body;
  try {
    const result = await pool.query(
      `INSERT INTO artisans (name, profession, phone, rating)
       VALUES ($1, $2, $3, $4) RETURNING *`,
      [name, profession, phone, rating || 0]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/artisans", async (req, res) => {
  try {
    const result = await pool.query("SELECT * FROM artisans ORDER BY id");
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get("/artisans/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query("SELECT * FROM artisans WHERE id=$1", [id]);
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Artisan non trouvé" });
    res.json(result.rows[0]);
  } catch (error) {
    res.status(500).json({ error: err.message });
  }
});
app.put("/artisans/:id", async (req, res) => {
  const { id } = req.params;
  const { name, profession, phone, rating } = req.body;
  try {
    const result = await pool.query(
      `UPDATE artisans SET name=$1, profession=$2, phone=$3, rating=$4
       WHERE id=$5 RETURNING *`,
      [name, profession, phone, rating || 0, id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Artisan non trouvé" });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});
app.delete("/artisans/:id", async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query(
      "DELETE FROM artisans WHERE id=$1 RETURNING*",
      [id]
    );
    if (result.rows.length === 0)
      return res.status(404).json({ error: "Artisan non trouvé" });
    res.json({ message: "Artisan non trouvé", artisan: result.rows[0] });
  } catch (error) {
    res.status(500).json({ error: err.message });
  }
});
app.listen(port, () => {
  console.log(`Server running on http://localhost:${port}`);
});