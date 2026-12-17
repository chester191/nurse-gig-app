require('dotenv').config();
const express = require('express');
const cors = require('cors');
const { Pool } = require('pg');
const bcrypt = require('bcryptjs');
const jwt = require('jsonwebtoken');

const app = express();
app.use(cors());
app.use(express.json());

const connectionString = process.env.DATABASE_URL || 'postgresql://postgres:postgres@localhost:5432/nursegig';
const isLocal = connectionString.includes('localhost') || connectionString.includes('127.0.0.1');
const pool = new Pool({
  connectionString,
  ssl: isLocal ? false : { rejectUnauthorized: false }
});

const JWT_SECRET = process.env.JWT_SECRET || 'dev-secret-change-me';

function authenticateToken(req, res, next) {
  const authHeader = req.headers['authorization'];
  const token = authHeader && authHeader.split(' ')[1];
  if (!token) return res.sendStatus(401);
  jwt.verify(token, JWT_SECRET, (err, user) => {
    if (err) return res.sendStatus(403);
    req.user = user;
    next();
  });
}

function calculatePersonalizedRate(baseWorkerRate, userId, shiftId) {
  const seed = (userId * 1000 + shiftId) % 100;
  const variation = (seed / 100 - 0.5) * 0.04;
  const rate = baseWorkerRate * (1 + variation);
  return Math.round(rate * 100) / 100;
}

function publicUser(row) {
  return {
    id: row.id,
    email: row.email,
    role: row.role,
    name: row.name,
    worker_score: row.worker_score
  };
}

app.post('/api/auth/register', async (req, res) => {
  const { email, password, name, role } = req.body;
  if (!['worker', 'facility'].includes(role)) return res.status(400).json({ error: 'Invalid role' });
  if (!email || !password || !name) return res.status(400).json({ error: 'Name, email, and password are required' });
  try {
    const hash = await bcrypt.hash(password, 10);
    const result = await pool.query(
      'INSERT INTO users (email, password_hash, role, name) VALUES ($1, $2, $3, $4) RETURNING id, email, role, name, worker_score',
      [email, hash, role, name]
    );
    const user = result.rows[0];
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user });
  } catch (err) {
    if (err.code === '23505') return res.status(400).json({ error: 'That email is already registered' });
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/auth/login', async (req, res) => {
  const { email, password } = req.body;
  try {
    const result = await pool.query('SELECT * FROM users WHERE email = $1', [email]);
    const user = result.rows[0];
    if (!user || !(await bcrypt.compare(password, user.password_hash))) {
      return res.status(401).json({ error: 'Invalid credentials' });
    }
    const token = jwt.sign({ id: user.id, role: user.role }, JWT_SECRET, { expiresIn: '7d' });
    res.json({ token, user: publicUser(user) });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/me', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, email, role, name, worker_score FROM users WHERE id = $1',
      [req.user.id]
    );
    if (!result.rows[0]) return res.status(404).json({ error: 'User not found' });
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/facilities', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, name, city, state, address FROM facilities ORDER BY name'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/facilities', authenticateToken, async (req, res) => {
  if (req.user.role !== 'facility') return res.status(403).json({ error: 'Facilities only' });
  const { name, city, state, address } = req.body;
  if (!name) return res.status(400).json({ error: 'Facility name is required' });
  try {
    const result = await pool.query(
      'INSERT INTO facilities (name, city, state, address) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, city || null, state || null, address || null]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/shifts/available', authenticateToken, async (req, res) => {
  if (req.user.role !== 'worker') return res.status(403).json({ error: 'Workers only' });
  try {
    const shiftsResult = await pool.query(`
      SELECT s.*, f.name as facility_name, f.city, f.state
      FROM shifts s
      JOIN facilities f ON s.facility_id = f.id
      WHERE s.status = 'open'
      ORDER BY s.start_time
    `);
    const shifts = shiftsResult.rows;

    for (const shift of shifts) {
      const baseWorkerRate = Number(shift.facility_bill_rate) * 0.80;
      const offerResult = await pool.query(
        'SELECT offered_rate FROM user_shift_offers WHERE user_id = $1 AND shift_id = $2',
        [req.user.id, shift.id]
      );
      if (offerResult.rows.length === 0) {
        const offeredRate = calculatePersonalizedRate(baseWorkerRate, req.user.id, shift.id);
        await pool.query(
          'INSERT INTO user_shift_offers (user_id, shift_id, offered_rate) VALUES ($1, $2, $3)',
          [req.user.id, shift.id, offeredRate]
        );
        shift.offered_rate = offeredRate;
      } else {
        shift.offered_rate = Number(offerResult.rows[0].offered_rate);
      }
      shift.strikethrough_rate = Math.round(shift.offered_rate * 1.03 * 100) / 100;
    }
    res.json(shifts);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/shifts', authenticateToken, async (req, res) => {
  if (req.user.role !== 'facility') return res.status(403).json({ error: 'Facilities only' });
  try {
    const result = await pool.query(`
      SELECT s.*, f.name as facility_name, f.city, f.state,
             b.agreed_rate, b.status as booking_status, u.name as worker_name
      FROM shifts s
      JOIN facilities f ON s.facility_id = f.id
      LEFT JOIN bookings b ON b.shift_id = s.id
      LEFT JOIN users u ON u.id = b.user_id
      ORDER BY s.start_time DESC
    `);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/shifts/:id/book', authenticateToken, async (req, res) => {
  if (req.user.role !== 'worker') return res.status(403).json({ error: 'Workers only' });
  const shiftId = parseInt(req.params.id, 10);
  try {
    const offer = await pool.query(
      'SELECT offered_rate FROM user_shift_offers WHERE user_id = $1 AND shift_id = $2',
      [req.user.id, shiftId]
    );
    if (offer.rows.length === 0) return res.status(400).json({ error: 'Open the shift before booking' });
    const rate = offer.rows[0].offered_rate;

    const shift = await pool.query('SELECT status FROM shifts WHERE id = $1', [shiftId]);
    if (!shift.rows[0] || shift.rows[0].status !== 'open') {
      return res.status(400).json({ error: 'Shift no longer available' });
    }

    await pool.query(
      'INSERT INTO bookings (shift_id, user_id, agreed_rate) VALUES ($1, $2, $3)',
      [shiftId, req.user.id, rate]
    );
    await pool.query('UPDATE shifts SET status = $1 WHERE id = $2', ['filled', shiftId]);
    res.json({ success: true, agreed_rate: rate });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/shifts/:id/cancel', authenticateToken, async (req, res) => {
  if (req.user.role !== 'facility') return res.status(403).json({ error: 'Facilities only' });
  const shiftId = parseInt(req.params.id, 10);
  try {
    const result = await pool.query(
      "UPDATE shifts SET status = 'cancelled' WHERE id = $1 AND status = 'open' RETURNING id",
      [shiftId]
    );
    if (!result.rows[0]) return res.status(400).json({ error: 'Only open shifts can be cancelled' });
    res.json({ success: true });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.post('/api/shifts', authenticateToken, async (req, res) => {
  if (req.user.role !== 'facility') return res.status(403).json({ error: 'Facilities only' });
  const { facility_id, role, start_time, end_time, facility_bill_rate } = req.body;
  if (!facility_id || !role || !start_time || !end_time || !facility_bill_rate) {
    return res.status(400).json({ error: 'Facility, role, times, and rate are required' });
  }
  try {
    const result = await pool.query(
      'INSERT INTO shifts (facility_id, role, start_time, end_time, facility_bill_rate) VALUES ($1, $2, $3, $4, $5) RETURNING *',
      [facility_id, role, start_time, end_time, facility_bill_rate]
    );
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

app.get('/api/bookings/me', authenticateToken, async (req, res) => {
  try {
    const result = await pool.query(`
      SELECT b.*, s.role, s.start_time, s.end_time, s.status as shift_status,
             f.name as facility_name, f.city, f.state
      FROM bookings b
      JOIN shifts s ON b.shift_id = s.id
      JOIN facilities f ON s.facility_id = f.id
      WHERE b.user_id = $1
      ORDER BY s.start_time DESC
    `, [req.user.id]);
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
});

const PORT = process.env.PORT || 3000;
app.listen(PORT, () => {
  console.log(`Nurse Gig backend running on port ${PORT}`);
});
