const router = require('express').Router();
const jwt = require('jsonwebtoken');
const User = require('../models/User');
const auth = require('../middleware/auth');

const sign = (user) =>
  jwt.sign({ sub: user._id.toString() }, process.env.JWT_SECRET, { expiresIn: process.env.JWT_EXPIRES_IN || '7d' });

router.post('/register', async (req, res, next) => {
  try {
    const { name, email, password } = req.body;
    if (typeof password !== 'string' || password.length < 8)
      return res.status(400).json({ message: 'Password must be at least 8 characters' });
    const user = await User.create({ name, email, password });
    res.status(201).json({ token: sign(user), user });
  } catch (e) { next(e); }
});

router.post('/login', async (req, res, next) => {
  try {
    const { email, password } = req.body;
    const user = await User.findOne({ email: String(email || '').toLowerCase() }).select('+password');
    if (!user || !(await user.matches(String(password || ''))))
      return res.status(401).json({ message: 'Incorrect email or password' });
    res.json({ token: sign(user), user });
  } catch (e) { next(e); }
});

// Logout is handled client-side by discarding the JWT; this endpoint just confirms the token is valid.
router.get('/me', auth, (req, res) => res.json({ user: req.user }));

module.exports = router;
