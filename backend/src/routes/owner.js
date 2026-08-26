const express = require('express');
const router = express.Router();
const pool = require('../db');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.use(auth);
router.use(roleCheck(['store_owner']));

router.get('/dashboard', async (req, res) => {
  try {
    const userId = req.user.id;

    const storeResult = await pool.query(
      'SELECT id, name, email, address, created_at FROM Stores WHERE owner_id = $1',
      [userId]
    );

    if (storeResult.rows.length === 0) {
      return res.status(404).json({ message: 'No store found for this owner' });
    }

    const store = storeResult.rows[0];

    const avgResult = await pool.query(
      'SELECT COALESCE(AVG(rating), 0) as average_rating, COUNT(*) as total_ratings FROM Ratings WHERE store_id = $1',
      [store.id]
    );

    const ratingsResult = await pool.query(
      `SELECT u.id as user_id, u.name as user_name, u.email as user_email, r.rating, r.created_at as rated_at
       FROM Ratings r
       JOIN Users u ON r.user_id = u.id
       WHERE r.store_id = $1
       ORDER BY r.created_at DESC`,
      [store.id]
    );

    res.status(200).json({
      store: {
        ...store,
        average_rating: parseFloat(parseFloat(avgResult.rows[0].average_rating).toFixed(2)),
        total_ratings: parseInt(avgResult.rows[0].total_ratings),
      },
      ratings: ratingsResult.rows,
    });
  } catch (err) {
    console.error('Owner dashboard error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
