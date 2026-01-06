const nodemailer = require('nodemailer');

const transporter = nodemailer.createTransport({
  service: 'gmail',
  auth: {
    user: 'pavancyber2025@gmail.com',        // your gmail address
    pass: 'oesuiyuvatazsoic'  // app password (no spaces)
  }
});

// Optional but very useful: verify connection at startup
transporter.verify(function (error, success) {
  if (error) {
    console.error('Mailer error ❌', error);
  } else {
    console.log('Mailer ready to send emails ✅');
  }
});

module.exports = transporter;
