const express = require('express');
const router = express.Router();
const bcrypt = require('bcryptjs');
const { body, validationResult, query } = require('express-validator');
const pool = require('../db');
const auth = require('../middleware/auth');
const roleCheck = require('../middleware/roleCheck');

router.use(auth);
router.use(roleCheck(['system_admin']));

router.get('/dashboard', async (req, res) => {
  try {
    const totalUsers = await pool.query('SELECT COUNT(*) FROM Users');
    const totalStores = await pool.query('SELECT COUNT(*) FROM Stores');
    const totalRatings = await pool.query('SELECT COUNT(*) FROM Ratings');

    res.status(200).json({
      totalUsers: parseInt(totalUsers.rows[0].count),
      totalStores: parseInt(totalStores.rows[0].count),
      totalRatings: parseInt(totalRatings.rows[0].count),
    });
  } catch (err) {
    console.error('Dashboard error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/users', [
  body('name').isLength({ min: 20, max: 60 }).withMessage('Name must be between 20 and 60 characters'),
  body('email').isEmail().withMessage('Must be a valid email'),
  body('password').custom((value) => {
    const regex = /^(?=.*[A-Z])(?=.*[!@#$%^&*])[a-zA-Z0-9!@#$%^&*]{8,16}$/;
    if (!regex.test(value)) {
      throw new Error('Password must be 8-16 chars with at least 1 uppercase and 1 special character');
    }
    return true;
  }),
  body('address').optional().isLength({ max: 400 }).withMessage('Address must be max 400 characters'),
  body('role').isIn(['system_admin', 'normal_user', 'store_owner']).withMessage('Invalid role'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, password, address, role } = req.body;

    const existingUser = await pool.query('SELECT id FROM Users WHERE email = $1', [email]);
    if (existingUser.rows.length > 0) {
      return res.status(400).json({ message: 'Email already registered' });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

    const result = await pool.query(
      'INSERT INTO Users (name, email, password, address, role) VALUES ($1, $2, $3, $4, $5) RETURNING id, name, email, address, role, created_at',
      [name, email, hashedPassword, address || '', role]
    );

    res.status(201).json({ message: 'User created successfully', user: result.rows[0] });
  } catch (err) {
    console.error('Create user error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/users', async (req, res) => {
  try {
    const { search, role, sortBy = 'name', sortOrder = 'asc', page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let queryStr = 'SELECT id, name, email, address, role, created_at FROM Users WHERE 1=1';
    let countQuery = 'SELECT COUNT(*) FROM Users WHERE 1=1';
    const params = [];
    const countParams = [];
    let paramIndex = 1;

    if (search) {
      const searchClause = ` AND (name ILIKE $${paramIndex} OR email ILIKE $${paramIndex} OR address ILIKE $${paramIndex})`;
      queryStr += searchClause;
      countQuery += searchClause;
      params.push(`%${search}%`);
      countParams.push(`%${search}%`);
      paramIndex++;
    }

    if (role) {
      const roleClause = ` AND role = $${paramIndex}`;
      queryStr += roleClause;
      countQuery += roleClause;
      params.push(role);
      countParams.push(role);
      paramIndex++;
    }

    const allowedSorts = ['name', 'email', 'created_at'];
    const safeSort = allowedSorts.includes(sortBy) ? sortBy : 'name';
    const safeOrder = sortOrder === 'desc' ? 'DESC' : 'ASC';
    queryStr += ` ORDER BY ${safeSort} ${safeOrder} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), offset);

    const result = await pool.query(queryStr, params);
    const countResult = await pool.query(countQuery, countParams);

    res.status(200).json({
      users: result.rows,
      total: parseInt(countResult.rows[0].count),
      page: parseInt(page),
      limit: parseInt(limit),
    });
  } catch (err) {
    console.error('List users error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/users/:id', async (req, res) => {
  try {
    const { id } = req.params;

    const result = await pool.query(
      'SELECT id, name, email, address, role, created_at FROM Users WHERE id = $1',
      [id]
    );

    if (result.rows.length === 0) {
      return res.status(404).json({ message: 'User not found' });
    }

    const user = result.rows[0];

    if (user.role === 'store_owner') {
      const storeResult = await pool.query(
        'SELECT s.id, s.name, s.email, s.address, COALESCE(AVG(r.rating), 0) as average_rating FROM Stores s LEFT JOIN Ratings r ON s.id = r.store_id WHERE s.owner_id = $1 GROUP BY s.id',
        [id]
      );

      if (storeResult.rows.length > 0) {
        user.store = storeResult.rows[0];
      }
    }

    res.status(200).json({ user });
  } catch (err) {
    console.error('Get user error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.post('/stores', [
  body('name').isLength({ min: 1, max: 60 }).withMessage('Store name must be 1-60 characters'),
  body('email').isEmail().withMessage('Must be a valid email'),
  body('address').isLength({ min: 1, max: 400 }).withMessage('Address is required (max 400 chars)'),
  body('owner_id').optional().isInt().withMessage('Owner ID must be an integer'),
], async (req, res) => {
  try {
    const errors = validationResult(req);
    if (!errors.isEmpty()) {
      return res.status(400).json({ errors: errors.array() });
    }

    const { name, email, address, owner_id } = req.body;

    const existingStore = await pool.query('SELECT id FROM Stores WHERE email = $1', [email]);
    if (existingStore.rows.length > 0) {
      return res.status(400).json({ message: 'Store email already registered' });
    }

    if (owner_id) {
      const ownerExists = await pool.query(
        "SELECT id FROM Users WHERE id = $1 AND role = 'store_owner'",
        [owner_id]
      );
      if (ownerExists.rows.length === 0) {
        return res.status(400).json({ message: 'Invalid owner_id. User must be a store_owner.' });
      }
    }

    const result = await pool.query(
      'INSERT INTO Stores (name, email, address, owner_id) VALUES ($1, $2, $3, $4) RETURNING *',
      [name, email, address, owner_id || null]
    );

    res.status(201).json({ message: 'Store created successfully', store: result.rows[0] });
  } catch (err) {
    console.error('Create store error:', err.message);
    res.status(500).json({ message: 'Server error' });
  }
});

router.get('/stores', async (req, res) => {
  try {
    const { search, sortBy = 'name', sortOrder = 'asc', page = 1, limit = 10 } = req.query;
    const offset = (parseInt(page) - 1) * parseInt(limit);

    let queryStr = `
      SELECT s.id, s.name, s.email, s.address, s.owner_id, s.created_at,
             COALESCE(AVG(r.rating), 0) as average_rating
      FROM Stores s
      LEFT JOIN Ratings r ON s.id = r.store_id
      WHERE 1=1
    `;
    let countQuery = 'SELECT COUNT(*) FROM Stores WHERE 1=1';
    const params = [];
    const countParams = [];
    let paramIndex = 1;

    if (search) {
      const searchClause = ` AND (s.name ILIKE $${paramIndex} OR s.email ILIKE $${paramIndex} OR s.address ILIKE $${paramIndex})`;
      queryStr += searchClause;
      countQuery += ` AND (name ILIKE $${paramIndex} OR email ILIKE $${paramIndex} OR address ILIKE $${paramIndex})`;
      params.push(`%${search}%`);
      countParams.push(`%${search}%`);
      paramIndex++;
    }

    const allowedSorts = ['name', 'email', 'created_at', 'average_rating'];
    const safeSort = allowedSorts.includes(sortBy) ? sortBy : 'name';
    const safeOrder = sortOrder === 'desc' ? 'DESC' : 'ASC';
    const sortColumn = safeSort === 'average_rating' ? 'average_rating' : `s.${safeSort}`;
    queryStr += ` GROUP BY s.id ORDER BY ${sortColumn} ${safeOrder} LIMIT $${paramIndex} OFFSET $${paramIndex + 1}`;
    params.push(parseInt(limit), offset);

    const result = await pool.query(queryStr, params);
    const countResult = await pool.query(countQuery, countParams);

    res.status(200).json({
      stores: result.rows.map((s) => ({
        ...s,
        average_rating: parseFloat(parseFloat(s.average_rating).toFixed(2)),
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

module.exports = router;
