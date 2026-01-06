var express = require('express');
var bcrypt = require('bcrypt');
var router = express.Router();
var pool = require('../config/db');

/* GET login page */
router.get('/', function(req, res) {
  res.render('login', { title: 'Login' });
});

/* POST login (PUG ONLY) */
router.post('/', async function(req, res) {
  const email = req.body.email?.trim();
  const password = req.body.password;

  try {
    const result = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (result.rows.length === 0) {
      return res.render('login', {
        title: 'Login',
        error: 'Invalid email or password'
      });
    }

    const user = result.rows[0];
    const match = await bcrypt.compare(password, user.password);

    if (!match) {
      return res.render('login', {
        title: 'Login',
        error: 'Invalid email or password'
      });
    }

    // ✅ save session
    req.session.user = {
      id: user.id,
      name: user.name,
      email: user.email
    };

    // ✅ THIS is what sends you to dashboard
    return res.redirect('/dashboard');

  } catch (err) {
    console.error(err);
    return res.render('login', {
      title: 'Login',
      error: 'Server error'
    });
  }
});

module.exports = router
