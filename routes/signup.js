var express = require('express');
var bcrypt = require('bcrypt');
var router = express.Router();
var pool = require('../config/db');

/* GET Signup page */
router.get('/', function(req, res) {
  res.render('signup', { title: 'Sign Up | Personal Alert System' });
});

/* POST Signup */
router.post('/', async function(req, res) {
  const { name, email, password } = req.body;

  try {
    // check if email exists
    const userCheck = await pool.query(
      'SELECT * FROM users WHERE email = $1',
      [email]
    );

    if (userCheck.rows.length > 0) {
      return res.render('signup', {
        title: 'Sign Up | Personal Alert System',
        error: 'Email already registered'
      });
    }

    const hashedPassword = await bcrypt.hash(password, 10);

await pool.query(
  'INSERT INTO users (name, email, password) VALUES ($1, $2, $3)',
  [name, email, hashedPassword]
);


    res.redirect('/login');

  } catch (err) {
    console.error(err);
    res.render('signup', {
      title: 'Sign Up | Personal Alert System',
      error: 'Something went wrong'
    });
  }
});

module.exports = router;
