// src/controllers/eventController.js
const pool = require('../dbconfig/db');

async function listEvents(req, res) {
  try {
    const [rows] = await pool.query('SELECT * FROM events ORDER BY start_time ASC');
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  }
}

async function getEvent(req, res) {
  const id = req.params.id;
  try {
    const [rows] = await pool.query('SELECT * FROM events WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ message: 'event not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  }
}

async function createEvent(req, res) {
  // organizer required (auth middleware)
  const { title, description, location, start_time, end_time, capacity } = req.body;
  const organizer_id = req.user.id;
  if (!title || !start_time) return res.status(400).json({ message: 'missing title or start_time' });

  try {
    const [result] = await pool.query(
      'INSERT INTO events (title, description, location, start_time, end_time, capacity, organizer_id) VALUES (?, ?, ?, ?, ?, ?, ?)',
      [title, description || null, location || null, start_time, end_time || null, capacity || 0, organizer_id]
    );
    const id = result.insertId;
    const [rows] = await pool.query('SELECT * FROM events WHERE id = ?', [id]);
    res.status(201).json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  }
}

async function updateEvent(req, res) {
  const id = req.params.id;
  const { title, description, location, start_time, end_time, capacity } = req.body;
  
  try {
    await pool.query(
      'UPDATE events SET title = COALESCE(?, title), description = COALESCE(?, description), location = COALESCE(?, location), start_time = COALESCE(?, start_time), end_time = COALESCE(?, end_time), capacity = COALESCE(?, capacity) WHERE id = ?',
      [title, description, location, start_time, end_time, capacity, id]
    );
    const [rows] = await pool.query('SELECT * FROM events WHERE id = ?', [id]);
    if (!rows.length) return res.status(404).json({ message: 'event not found' });
    res.json(rows[0]);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  }
}

async function deleteEvent(req, res) {
  const id = req.params.id;
  try {
    const [result] = await pool.query('DELETE FROM events WHERE id = ?', [id]);
    if (result.affectedRows === 0) return res.status(404).json({ message: 'event not found' });
    res.json({ message: 'deleted' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  }
}

module.exports = { listEvents, getEvent, createEvent, updateEvent, deleteEvent };
