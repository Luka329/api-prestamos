const express = require('express');
const cors = require('cors');
const app = express();
const pool = require('./src/db');
require('dotenv').config();

app.use(cors()); 
app.use(express.json());

// GET: Obtener todos los préstamos
app.get('/prestamos', async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM prestamos ORDER BY id ASC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// POST: Registrar préstamo con fecha límite seleccionada
app.post('/prestamos', async (req, res) => {
  const { libro_id, usuario_nombre, fecha_limite } = req.body;
  const fecha_prestamo = new Date(); // Fecha actual

  try {
    const result = await pool.query(
      'INSERT INTO prestamos (libro_id, usuario_nombre, fecha_prestamo, fecha_limite) VALUES ($1, $2, $3, $4) RETURNING *',
      [libro_id, usuario_nombre, fecha_prestamo, fecha_limite]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// DELETE: Eliminar un préstamo
app.delete('/prestamos/:id', async (req, res) => {
  try {
    await pool.query('DELETE FROM prestamos WHERE id = $1', [req.params.id]);
    res.json({ message: 'Préstamo eliminado' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

// PUT: Editar un préstamo
app.put('/prestamos/:id', async (req, res) => {
  const { libro_id, usuario_nombre, fecha_limite } = req.body;
  try {
    const result = await pool.query(
      'UPDATE prestamos SET libro_id = $1, usuario_nombre = $2, fecha_limite = $3 WHERE id = $4 RETURNING *',
      [libro_id, usuario_nombre, fecha_limite, req.params.id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3003;
app.listen(PORT, () => console.log(`API Préstamos corriendo en puerto ${PORT}`));