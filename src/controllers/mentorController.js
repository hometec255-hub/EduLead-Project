const pool = require('../config/db');

// Get all mentors
const getAllMentors = async (req, res) => {
  try {
    const result = await pool.query('SELECT * FROM mentors ORDER BY id DESC');
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Get mentor by ID
const getMentorById = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('SELECT * FROM mentors WHERE id=$1', [id]);
    if (!result.rows[0]) {
      return res.status(404).json({ error: 'Mentor not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create mentor
const createMentor = async (req, res) => {
  const { name, expertise, description, contact_info } = req.body;
  try {
    const result = await pool.query(
      'INSERT INTO mentors (name, expertise, description, contact_info) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, expertise, description, contact_info]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Update mentor
const updateMentor = async (req, res) => {
  const { id } = req.params;
  const { name, expertise, description, contact_info } = req.body;
  try {
    const result = await pool.query(
      'UPDATE mentors SET name=$1, expertise=$2, description=$3, contact_info=$4 WHERE id=$5 RETURNING *',
      [name, expertise, description, contact_info, id]
    );
    if (!result.rows[0]) {
      return res.status(404).json({ error: 'Mentor not found' });
    }
    res.json(result.rows[0]);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Delete mentor
const deleteMentor = async (req, res) => {
  const { id } = req.params;
  try {
    const result = await pool.query('DELETE FROM mentors WHERE id=$1 RETURNING id', [id]);
    if (!result.rows[0]) {
      return res.status(404).json({ error: 'Mentor not found' });
    }
    res.json({ message: 'Mentor deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getAllMentors,
  getMentorById,
  createMentor,
  updateMentor,
  deleteMentor
};


