const pool = require('../config/db');

// Get all mentorships
const getAllMentorships = async (req, res) => {
  try {
    const result = await pool.query(
      'SELECT id, student_id, mentor_id, request_message, status, created_at FROM mentorships ORDER BY id DESC'
    );
    res.json(result.rows);
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

// Create mentorship
const createMentorship = async (req, res) => {
  const { student_id, mentor_id, request_message, status } = req.body;
  try {
    // Validate foreign keys
    const [studentResult, mentorResult] = await Promise.all([
      pool.query('SELECT id FROM students WHERE id=$1', [student_id]),
      pool.query('SELECT id FROM mentors WHERE id=$1', [mentor_id])
    ]);

    if (!studentResult.rows[0]) {
      return res.status(400).json({ error: 'Invalid student_id: student does not exist' });
    }
    if (!mentorResult.rows[0]) {
      return res.status(400).json({ error: 'Invalid mentor_id: mentor does not exist' });
    }

    const result = await pool.query(
      `INSERT INTO mentorships (student_id, mentor_id, request_message, status) VALUES ($1, $2, $3, COALESCE($4, 'pending')) RETURNING *`,
      [student_id, mentor_id, request_message, status]
    );
    res.status(201).json(result.rows[0]);
  } catch (err) {
    if (err && err.code === '23503') {
      return res.status(400).json({ error: 'Foreign key constraint failed. Verify student_id and mentor_id.' });
    }
    res.status(500).json({ error: err.message });
  }
};

// Update mentorship
const updateMentorship = async (req, res) => {
  const { id } = req.params;
  const { mentor_id, request_message, status } = req.body;
  try {
    if (mentor_id !== undefined && mentor_id !== null) {
      const mentorExists = await pool.query('SELECT id FROM mentors WHERE id=$1', [mentor_id]);
      if (!mentorExists.rows[0]) {
        return res.status(400).json({ error: 'Invalid mentor_id: mentor does not exist' });
      }
    }

    const result = await pool.query(
      'UPDATE mentorships SET mentor_id=$1, request_message=$2, status=$3 WHERE id=$4 RETURNING *',
      [mentor_id, request_message, status, id]
    );
    res.json(result.rows[0]);
  } catch (err) {
    if (err && err.code === '23503') {
      return res.status(400).json({ error: 'Foreign key constraint failed. Verify mentor_id.' });
    }
    res.status(500).json({ error: err.message });
  }
};

// Delete mentorship
const deleteMentorship = async (req, res) => {
  const { id } = req.params;
  try {
    await pool.query('DELETE FROM mentorships WHERE id=$1', [id]);
    res.json({ message: 'Mentorship deleted successfully' });
  } catch (err) {
    res.status(500).json({ error: err.message });
  }
};

module.exports = {
  getAllMentorships,
  createMentorship,
  updateMentorship,
  deleteMentorship
};
