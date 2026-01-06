var createError = require('http-errors');
var express = require('express');
var path = require('path');
var cookieParser = require('cookie-parser');
var logger = require('morgan');
var session = require('express-session');

var indexRouter = require('./routes/index');
var usersRouter = require('./routes/users');
var loginRouter = require('./routes/login');
var signupRouter = require('./routes/signup');
var dashboardRouter = require('./routes/dashboard');
var alertRouter = require('./routes/alerts');
var contactRouter = require('./routes/contacts');
var logoutRouter = require('./routes/logout');

var app = express();
var cors = require('cors');
var authApiRouter = require('./routes/auth');
var apiAuthRouter = require('./routes/api-auth');




// view engine setup
app.set('views', path.join(__dirname, 'views'));
app.set('view engine', 'jade');

app.use(logger('dev'));
app.use(express.json());
app.use(express.urlencoded({ extended: false }));
app.use(cookieParser());
app.use(express.static(path.join(__dirname, 'public')));
app.use('/api', apiAuthRouter);
app.use('/api/auth', authApiRouter);
// ✅ SESSION (before routes)
app.use(session({
  secret: 'personal-alert-secret',
  resave: false,
  saveUninitialized: false
}));

// make user available in views
app.use(function(req, res, next) {
  res.locals.user = req.session.user;
  next();
});

// ROUTES
app.use('/', indexRouter);
app.use('/login', loginRouter);
app.use('/signup', signupRouter);
app.use('/dashboard', dashboardRouter);
app.use('/alerts', alertRouter);
app.use('/contacts', contactRouter);
app.use('/logout', logoutRouter);
app.use('/users', usersRouter);

// catch 404
app.use(function(req, res, next) {
  next(createError(404));
});

// error handler
app.use(function(err, req, res, next) {
  res.locals.message = err.message;
  res.locals.error = req.app.get('env') === 'development' ? err : {};
  res.status(err.status || 500);
  res.render('error');
});
app.use(cors({
  origin: [
    'http://localhost:5173',          // React dev
    'https://your-netlify-site.netlify.app' // Netlify later
  ],
  credentials: true
}));


module.exports = app;
