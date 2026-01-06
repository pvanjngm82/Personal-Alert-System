var express = require('express');
var router = express.Router();
var pool = require('../config/db');

/* Authentication middleware */
function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  res.redirect('/login');
}

/* Add trusted contact */
router.post('/add', isAuthenticated, async function(req, res) {
  try {
    const { name, contact } = req.body;
    const userId = req.session.user.id;

    await pool.query(
      'INSERT INTO trusted_contacts (user_id, name, contact) VALUES ($1, $2, $3)',
      [userId, name, contact]
    );

    res.redirect('/dashboard');
  } catch (err) {
    console.error(err);
    res.status(500).send('Error adding contact');
  }
});

module.exports = router;
