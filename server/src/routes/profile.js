const router = require('express').Router();
const User = require('../models/User');
const auth = require('../middleware/auth');

router.use(auth);

router.get('/', (req, res) => res.json({ user: req.user }));

router.put('/', async (req, res, next) => {
  try {
    const { name, email, phone, bio } = req.body; // whitelist: nothing else can be changed here
    Object.assign(req.user, { name, email, phone, bio });
    await req.user.save();
    res.json({ user: req.user });
  } catch (e) { next(e); }
});

router.put('/password', async (req, res, next) => {
  try {
    const { currentPassword, newPassword } = req.body;
    const user = await User.findById(req.user._id).select('+password');
    if (!(await user.matches(String(currentPassword || ''))))
      return res.status(400).json({ message: 'Current password is incorrect' });
    if (typeof newPassword !== 'string' || newPassword.length < 8)
      return res.status(400).json({ message: 'New password must be at least 8 characters' });
    user.password = newPassword;
    await user.save();
    res.json({ message: 'Password updated' });
  } catch (e) { next(e); }
});

module.exports = router;
