// routes/alerts.js

var express = require('express');
var router = express.Router();
var pool = require('../config/db');
var transporter = require('../config/mailer');

/* Authentication middleware */
function isAuthenticated(req, res, next) {
  if (req.session.user) return next();
  res.redirect('/login');
}
router.post('/api/emergency', isAuthenticated, async function(req, res) {
  // SAME logic
  // but instead of redirect:
  res.json({ success: true });
});

/* POST Emergency Alert */
router.post('/emergency', isAuthenticated, async function (req, res) {
  try {
    const userId = req.session.user.id;
    const { message, latitude, longitude } = req.body;

    /* 1️⃣ Insert alert and get alert ID */
    const alertResult = await pool.query(
      `INSERT INTO alerts (user_id, message, latitude, longitude, status)
       VALUES ($1, $2, $3, $4, 'SENT')
       RETURNING id`,
      [userId, message, latitude || null, longitude || null]
    );

    const alertId = alertResult.rows[0].id;

    /* 2️⃣ Fetch all trusted contacts */
    const contactsResult = await pool.query(
      `SELECT name, contact 
       FROM trusted_contacts 
       WHERE user_id = $1`,
      [userId]
    );

    /* 3️⃣ Prepare Google Maps link */
    const locationLink =
      latitude && longitude
        ? `https://www.google.com/maps?q=${latitude},${longitude}`
        : 'Location not available';

    /* 4️⃣ Store recipients + send emails */
    for (let c of contactsResult.rows) {

      // Save who received this alert
      await pool.query(
        `INSERT INTO alert_recipients (alert_id, contact_name, contact_value)
         VALUES ($1, $2, $3)`,
        [alertId, c.name, c.contact]
      );

      // Send email ONLY if contact is email
      if (c.contact.includes('@')) {
        await transporter.sendMail({
          from: '"Personal Safety Alert" <pavancyber2025@gmail.com>',
          to: c.contact,
          subject: '🚨 Emergency Alert',
          text: 
`Emergency Alert Triggered!

User needs immediate help.

Message: ${message}
Location: ${locationLink}

Please respond immediately.`
        });
      }
    }

    /* 5️⃣ Redirect back to dashboard */
    res.redirect('/dashboard');

  } catch (err) {
    console.error('ALERT ERROR:', err);
    res.status(500).send('Error sending emergency alert');
  }
});

module.exports = router;
