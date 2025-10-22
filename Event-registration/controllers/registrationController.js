const pool = require('../dbconfig/db')
const {statuscodes} =require('http-status-codes')

async function registerForEvent(req, res) {
  const user_id = req.user.id;
  const { event_id } = req.body;
  if (!event_id) return res.status(400).json({ message: 'event_id required' });

  try {
    
    const [events] = await pool.query('SELECT * FROM events WHERE id = ?', [event_id]);
    if (!events.length) return res.status(404).json({ message: 'event not found' });
    const event = events[0];

    if (event.capacity && event.capacity > 0) {
      const [countRows] = await pool.query('SELECT COUNT(*) as cnt FROM registrations WHERE event_id = ? AND status = "registered"', [event_id]);
      const current = countRows[0].cnt;
      if (current >= event.capacity) return res.status(400).json({ message: 'event is full' });
    }

    
    try {
      const [result] = await pool.query('INSERT INTO registrations (user_id, event_id) VALUES (?, ?)', [user_id, event_id]);
      const [regs] = await pool.query('SELECT * FROM registrations WHERE id = ?', [result.insertId]);
      return res.status(201).json(regs[0]);
    } catch (err) {
  
      if (err.code === 'ER_DUP_ENTRY') {
        
        await pool.query('UPDATE registrations SET status = "registered", registered_at = NOW() WHERE user_id = ? AND event_id = ?', [user_id, event_id]);
        const [rows] = await pool.query('SELECT * FROM registrations WHERE user_id = ? AND event_id = ?', [user_id, event_id]);
        return res.status(200).json(rows[0]);
      }
      throw err;
    }
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  }
}

async function getUserRegistrations(req, res) {
  // user can fetch own registrations; admin can fetch by userId param
  const userId = req.params.userId || req.user.id;
  try {
    const [rows] = await pool.query(
      `SELECT r.*, e.title, e.start_time, e.end_time, e.location
       FROM registrations r
       JOIN events e ON r.event_id = e.id
       WHERE r.user_id = ?
       ORDER BY r.registered_at DESC`,
      [userId]
    );
    res.json(rows);
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  }
}

async function cancelRegistration(req, res) {
  const user_id = req.user.id;
  const regId = req.params.id;
  try {
    // ensure ownership or admin
    const [rows] = await pool.query('SELECT * FROM registrations WHERE id = ?', [regId]);
    if (!rows.length) return res.status(404).json({ message: 'registration not found' });
    const reg = rows[0];
    if (reg.user_id !== user_id && req.user.role !== 'admin') {
      return res.status(403).json({ message: 'forbidden' });
    }
    await pool.query('UPDATE registrations SET status = "cancelled" WHERE id = ?', [regId]);
    res.json({ message: 'cancelled' });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  }
}

module.exports = { registerForEvent, getUserRegistrations, cancelRegistration };
