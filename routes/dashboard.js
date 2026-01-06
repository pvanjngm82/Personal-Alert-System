// routes/dashboard.js

var express = require('express');
var router = express.Router();
var pool = require('../config/db');

/* Authentication middleware */
function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  res.redirect('/login');
}

/* GET Dashboard */
router.get('/', isAuthenticated, async function (req, res) {
  try {
    const userId = req.session.user.id;

    /* 1️⃣ Fetch alerts with recipients */
    const alertsResult = await pool.query(
      `
      SELECT 
        a.*,
        (
          SELECT json_agg(
            json_build_object(
              'name', r.contact_name,
              'contact', r.contact_value
            )
          )
          FROM alert_recipients r
          WHERE r.alert_id = a.id
        ) AS recipients
      FROM alerts a
      WHERE a.user_id = $1
      ORDER BY a.created_at DESC
      `,
      [userId]
    );

    /* 2️⃣ Fetch trusted contacts separately */
    const contactsResult = await pool.query(
      `
      SELECT name, contact 
      FROM trusted_contacts 
      WHERE user_id = $1
      ORDER BY name
      `,
      [userId]
    );

    /* 3️⃣ Render dashboard */
    res.render('dashboard', {
      title: 'Dashboard',
      user: req.session.user,
      alerts: alertsResult.rows,
      contacts: contactsResult.rows
    });

  } catch (err) {
    console.error('DASHBOARD ERROR:', err);

    res.render('dashboard', {
      title: 'Dashboard',
      user: req.session.user,
      alerts: [],
      contacts: []
    });
  }
});

module.exports = router;
