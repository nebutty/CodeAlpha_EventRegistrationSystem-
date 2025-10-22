const jwt = require('jsonwebtoken')

const {statuscodes} = require('http-status-codes')
const pool = require('../dbconfig/db')
const {hashed,compare} = require('../utils/hash')



async function register(req,res){
    
    const { name, email, password, role } = req.body;
    if (!name || !email || !password) return res.status(statuscodes.BAD_REQUEST).json({ message: 'missing fields' });

    try{

        
        const [rows] = await pool.query('SELECT id FROM users WHERE email = ?', [email]);
    if (rows.length) return res.status(statuscodes.CONFLICT).json({ message: 'email already registered' });

        const hashed_pass = await hashed(password)
        const [result] = await pool.query(
      'INSERT INTO users (name, email, password_hash, role) VALUES (?, ?, ?, ?)',
      [name, email, hashed_pass, role || 'user']
    );

    const userID = result.insertId;

    const token = jwt.sign({id:userID,email,role:role || 'user'},process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    res.status(201).json({ token, user: { id: userId, name, email, role: role || 'user' } });
    }catch(error){
        console.error(err);
    res.status(500).json({ message: 'server error' });
  }
    
}

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ message: 'missing fields' });
  try {
    const [rows] = await pool.query('SELECT id, name, email, password_hash, role FROM users WHERE email = ?', [email]);
    if (!rows.length) return res.status(401).json({ message: 'invalid credentials' });

    const user = rows[0];
    const ok = await comparePassword(password, user.password_hash);
    if (!ok) return res.status(401).json({ message: 'invalid credentials' });

    const token = jwt.sign({ id: user.id, email: user.email, role: user.role }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });
    res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'server error' });
  }
}

module.exports = { register, login };