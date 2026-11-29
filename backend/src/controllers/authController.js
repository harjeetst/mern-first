import crypto from 'crypto';
import jwt from 'jsonwebtoken';
import sendEmail from '../utils/sendEmail.js';
import User from '../models/User.js';

const cookieOptions = {
  httpOnly: true, // JS in the browser cannot read it (protects against XSS)
  sameSite: 'lax',
  secure: process.env.NODE_ENV === 'production',
  maxAge: 7 * 24 * 60 * 60 * 1000,
};

const sendToken = (res, user, status = 200) => {
  const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, { expiresIn: '7d' });
  res.cookie('token', token, cookieOptions);
  res.status(status).json({ id: user._id, name: user.name, email: user.email });
};

export const register = async (req, res) => {
  const { name, email, password } = req.body;
  if (!name || !email || !password)
    return res.status(400).json({ message: 'Name, email and password are required' });
  if (password.length < 6)
    return res.status(400).json({ message: 'Password must be at least 6 characters' });
  if (await User.findOne({ email: email.toLowerCase() }))
    return res.status(409).json({ message: 'Email already registered' });

  const user = await User.create({ name, email, password });
  sendToken(res, user, 201);
};

export const login = async (req, res) => {
  const { email, password } = req.body;
  const user = await User.findOne({ email: (email || '').toLowerCase() }).select('+password');
  if (!user || !(await user.matchPassword(password || '')))
    return res.status(401).json({ message: 'Invalid email or password' });
  sendToken(res, user);
};

export const logout = (req, res) => {
  res.clearCookie('token', { ...cookieOptions, maxAge: undefined });
  res.json({ message: 'Logged out' });
};

export const me = (req, res) => {
  const { _id, name, email } = req.user;
  res.json({ id: _id, name, email });
};

const hashToken = (token) => crypto.createHash('sha256').update(token).digest('hex');

export const forgotPassword = async (req, res) => {
  // Same response whether or not the email exists, so attackers can't discover registered emails
  const genericReply = { message: 'If that email is registered, a reset link has been sent.' };
  const user = await User.findOne({ email: (req.body.email || '').toLowerCase() });
  if (!user) return res.json(genericReply);

  // Random token goes in the email; only its hash is stored in the DB
  const token = crypto.randomBytes(32).toString('hex');
  user.resetPasswordToken = hashToken(token);
  user.resetPasswordExpires = Date.now() + 15 * 60 * 1000; // 15 minutes
  await user.save();

  const link = `${process.env.CLIENT_URL}/reset-password/${token}`;
  try {
    await sendEmail({
      to: user.email,
      subject: 'Reset your password',
      text: `Click the link to reset your password (valid for 15 minutes):\n\n${link}\n\nIf you didn't request this, ignore this email.`,
    });
  } catch (err) {
    console.error('Email failed:', err.message);
    user.resetPasswordToken = undefined;
    user.resetPasswordExpires = undefined;
    await user.save();
    return res.status(500).json({ message: 'Could not send email. Try again later.' });
  }
  res.json(genericReply);
};

export const resetPassword = async (req, res) => {
  const { password } = req.body;
  if (!password || password.length < 6)
    return res.status(400).json({ message: 'Password must be at least 6 characters' });

  const user = await User.findOne({
    resetPasswordToken: hashToken(req.params.token),
    resetPasswordExpires: { $gt: Date.now() },
  }).select('+resetPasswordToken +resetPasswordExpires');
  if (!user) return res.status(400).json({ message: 'Reset link is invalid or has expired' });

  user.password = password; // hashed by the pre-save hook
  user.resetPasswordToken = undefined; // single use
  user.resetPasswordExpires = undefined;
  await user.save();
  res.json({ message: 'Password updated. You can now log in.' });
};
