const express = require('express');
const router = express.Router();
const { body, validationResult, query } = require('express-validator');
const pool = require('../db');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.use(auth);

router.get('/', async (req, res) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'asc', page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let queryStr = `
      SELECT s.id, s.name, s.address,
             COALESCE(AVG(r.rating), 0) as average_rating,
             ur.rating as user_rating
      FROM Stores s
      LEFT JOIN Ratings r ON s.id = r.store_id
      LEFT JOIN Ratings ur ON s.id = ur.store_id AND ur.user_id = $1
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) FROM Stores WHERE 1=1';
    const params = [req.user.id];
    const countParams = [];
    let paramIndex = 2;

    if (search) {
      const searchClause = ` AND (s.name ILIKE $${paramIndex} OR s.address ILIKE $${paramIndex})`;
      queryStr += searchClause;
      countQuery += ` AND (name ILIKE $1 OR address ILIKE $1)`;
      params.push(`%${search}%`);
      countParams.push(`%${search}%`);
      paramIndex++;
    }

    const allowedSorts = ['name', 'address', 'average_rating'];
    const safeSort = allowedSorts.includes(sortBy) ? sortBy : 'name';
    const safeOrder = sortOrder === 'desc' ? 'DESC' : 'ASC';
    const sortColumn = safeSort === 'average_rating' ? 'average_rating' : `s.${safeSort}`;
    queryStr += ` GROUP BY s.id, ur.rating ORDER BY ${sortColumn} ${safeOrder} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), offset);

    const result = await pool.query(queryStr, params);
    const countResult = await pool.query(countQuery, countParams);

    res.status(200).json({
      stores: result.rows.map((s) => ({
        id: s.id,
        name: s.name,
        address: s.address,
        average_rating: parseFloat(parseFloat(s.average_rating).toFixed(2)),
        user_rating: s.user_rating || null,
      })),
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (err) {
    console.error('List stores error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/:id/rate', roleCheck(['normal_user']), [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    const storeExists = await pool.query('SELECT id FROM Stores WHERE id = $1', [id]);
    if (storeExists.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const existingRating = await pool.query(
      'SELECT id FROM Ratings WHERE user_id = $1 AND store_id = $2',
      [userId, id]
    );

    if (existingRating.rows.length > 0) {
      await pool.query(
        'UPDATE Ratings SET rating = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 AND store_id = $3',
        [rating, userId, id]
      );
      res.status(200).json({ message: 'Rating updated successfully' });
    } else {
      await pool.query(
        'INSERT INTO Ratings (user_id, store_id, rating) VALUES ($1, $2, $3)',
        [userId, id, rating]
      );
      res.status(201).json({ message: 'Rating submitted successfully' });
    }
  } catch (err) {
    console.error('Rate store error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.put('/:id/rate', roleCheck(['normal_user']), [
  body('rating').isInt({ min: 1, max: 5 }).withMessage('Rating must be between 1 and 5'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { id } = req.params;
    const { rating } = req.body;
    const userId = req.user.id;

    const storeExists = await pool.query('SELECT id FROM Stores WHERE id = $1', [id]);
    if (storeExists.rows.length === 0) {
      return res.status(404).json({ message: 'Store not found' });
    }

    const existingRating = await pool.query(
      'SELECT id FROM Ratings WHERE user_id = $1 AND store_id = $2',
      [userId, id]
    );

    if (existingRating.rows.length === 0) {
      return res.status(404).json({ message: 'No existing rating found. Use POST to submit a new rating.' });
    }

    await pool.query(
      'UPDATE Ratings SET rating = $1, updated_at = CURRENT_TIMESTAMP WHERE user_id = $2 AND store_id = $3',
      [rating, userId, id]
    );

    res.status(200).json({ message: 'Rating updated successfully' });
  } catch (err) {
    console.error('Update rating error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

module.exports = router;
