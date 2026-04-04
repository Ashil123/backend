const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
// const eventBus = require("../events/eventBus");
// const EVENTS = require("../events/event");

const generateToken = (id) => {
  return jwt.sign({ id }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// Register
exports.register = async (req, res) => {
  const { name, email, password } = req.body;
  const userExists = await User.findOne({ email });
  if (userExists) return res.status(400).json({ msg: "User exists" });

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashed,
  });
  // eventBus.emit(EVENTS.USER_REGISTERED, { user });

  res.json({
    _id: user._id,
    token: generateToken(user._id),
  });
};

// Login
exports.login = async (req, res) => {
  const { email, password } = req.body;

  const user = await User.findOne({ email });
  if (!user) return res.status(400).json({ msg: "Invalid credentials" });

  const isMatch = await bcrypt.compare(password, user.password);
  if (!isMatch) return res.status(400).json({ msg: "Invalid credentials" });
  res.json({
    _id: user._id,
    name: user.name || 'No Name',
    token: generateToken(user._id),
  });
};

// Protected route  
exports.getProfile = async (req, res) => {
  const user = await User.findOne({ _id: req.user.id });
  //  eventBus.emit(EVENTS.POST_CREATED, { name: user?.name });
  res.json({ msg: `Protected data for ${user?.name || 'User'}`, user: req.user, details: user });
};