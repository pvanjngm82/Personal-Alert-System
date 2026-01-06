var express = require('express');
var router = express.Router();

router.get('/me', function(req, res) {
  if (!req.session.user) {
    return res.status(401).json({ authenticated: false });
  }

  res.json({
    authenticated: true,
    user: req.session.user
  });
});

module.exports = router;
