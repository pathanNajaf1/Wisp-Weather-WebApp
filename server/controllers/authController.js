const jwt = require('jsonwebtoken');
const User = require('../models/User');

function signToken(userId) {
  return jwt.sign({ id: userId }, process.env.JWT_SECRET, { expiresIn: '30d' });
}

function shapeUser(user) {
  return {
    id: user._id,
    username: user.username,
    email: user.email,
    savedCities: user.savedCities,
    preferredUnits: user.preferredUnits,
  };
}

async function register(req, res) {
  try {
    const { username, email, password } = req.body;
    if (!username || !email || !password) {
      return res.status(400).json({ message: 'username, email and password are required' });
    }

    const existing = await User.findOne({ $or: [{ email }, { username }] });
    if (existing) {
      return res.status(409).json({ message: 'A user with that email or username already exists' });
    }

    const user = await User.create({ username, email, password });
    const token = signToken(user._id);
    res.status(201).json({ token, user: shapeUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Registration failed', error: err.message });
  }
}

async function login(req, res) {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({ message: 'email and password are required' });
    }

    const user = await User.findOne({ email });
    if (!user || !(await user.comparePassword(password))) {
      return res.status(401).json({ message: 'Invalid email or password' });
    }

    const token = signToken(user._id);
    res.json({ token, user: shapeUser(user) });
  } catch (err) {
    res.status(500).json({ message: 'Login failed', error: err.message });
  }
}

async function getMe(req, res) {
  res.json({ user: shapeUser(req.user) });
}

async function saveCity(req, res) {
  try {
    const { city } = req.body;
    if (!city) return res.status(400).json({ message: 'city is required' });

    const normalized = city.trim();
    if (!req.user.savedCities.some((c) => c.toLowerCase() === normalized.toLowerCase())) {
      req.user.savedCities.push(normalized);
      await req.user.save({ validateModifiedOnly: true });
    }
    res.json({ savedCities: req.user.savedCities });
  } catch (err) {
    res.status(500).json({ message: 'Could not save city', error: err.message });
  }
}

async function removeCity(req, res) {
  try {
    const { city } = req.params;
    req.user.savedCities = req.user.savedCities.filter(
      (c) => c.toLowerCase() !== city.toLowerCase()
    );
    await req.user.save({ validateModifiedOnly: true });
    res.json({ savedCities: req.user.savedCities });
  } catch (err) {
    res.status(500).json({ message: 'Could not remove city', error: err.message });
  }
}

async function updatePreferences(req, res) {
  try {
    const { preferredUnits } = req.body;
    if (!['metric', 'imperial'].includes(preferredUnits)) {
      return res.status(400).json({ message: 'preferredUnits must be "metric" or "imperial"' });
    }
    req.user.preferredUnits = preferredUnits;
    await req.user.save({ validateModifiedOnly: true });
    res.json({ user: shapeUser(req.user) });
  } catch (err) {
    res.status(500).json({ message: 'Could not update preferences', error: err.message });
  }
}

module.exports = { register, login, getMe, saveCity, removeCity, updatePreferences };
