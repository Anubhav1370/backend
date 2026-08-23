const { body, validationResult } = require('express-validator');
const { asyncHandler, ok, fail } = require('../utils/http');
const { HttpError } = require('../utils/http');
const { signToken, publicUser } = require('../middleware/auth');
const userService = require('../services/userService');

const registerValidators = [
  body('name').trim().isLength({ min: 2, max: 100 }).withMessage('Name is required'),
  body('email').isEmail().normalizeEmail().withMessage('Valid email is required'),
  body('password').isLength({ min: 6 }).withMessage('Password must be at least 6 characters')
];

const loginValidators = [
  body('password').notEmpty().withMessage('Password is required'),
  body().custom((_, { req }) => {
    const id = (req.body.email || req.body.username || '').toString().trim();
    if (!id) throw new Error('Email is required');
    return true;
  })
];

function handleValidation(req, res) {
  const errors = validationResult(req);
  if (!errors.isEmpty()) {
    fail(res, errors.array()[0].msg, 400);
    return false;
  }
  return true;
}

exports.register = [
  ...registerValidators,
  asyncHandler(async (req, res) => {
    if (!handleValidation(req, res)) return;
    const user = await userService.createUser({
      name: req.body.name,
      email: req.body.email,
      password: req.body.password,
      role: 'USER'
    });
    const token = signToken(user);
    return ok(res, 'Registration successful', { user, token }, 201);
  })
];

exports.login = [
  ...loginValidators,
  asyncHandler(async (req, res) => {
    if (!handleValidation(req, res)) return;
    const email = (req.body.email || req.body.username || '').trim();
    const user = await userService.verifyPassword(email, req.body.password);
    const token = signToken(user);
    return ok(res, 'Login successful', { user, token });
  })
];

exports.me = asyncHandler(async (req, res) => {
  return ok(res, 'OK', { user: publicUser(req.user) });
});

exports.logout = asyncHandler(async (req, res) => {
  return ok(res, 'Logout successful', {});
});

exports._handleError = (err, req, res, next) => {
  if (err instanceof HttpError) return fail(res, err.message, err.status);
  next(err);
};
