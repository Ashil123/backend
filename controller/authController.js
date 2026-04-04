const User = require("../models/User");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
// const eventBus = require("../events/eventBus");
// const EVENTS = require("../events/event");

const generateToken = (id, role = 'employee') => {
  return jwt.sign({ id, role }, process.env.JWT_SECRET, { expiresIn: "1d" });
};

// Register
exports.register = async (req, res) => {
  const { name, email, password, department } = req.body;
  const userExists = await User.findOne({ email });
  if (userExists) return res.status(400).json({ msg: "User exists" });

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashed,
    department,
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
    role: user.role,
    token: generateToken(user._id, user.role),
  });
};

// Protected route  
exports.getProfile = async (req, res) => {
  const user = await User.findOne({ _id: req.user.id }).select('_id name email department role');
  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    department: user.department,
    role: user.role,
    msg: `Welcome ${user?.name || 'User'}`,
  });
};