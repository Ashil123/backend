const User = require('../models/User');
const Feedback = require('../models/Feedback');
const bcrypt = require('bcryptjs');
const mongoose = require('mongoose');
const eventBus = require('../events/eventBus');
const EVENTS = require('../events/event');

// Create employee
exports.createEmployee = async (req, res) => {
  const { name, email, password, department } = req.body;
  const userExists = await User.findOne({ email });
  if (userExists) return res.status(400).json({ msg: 'User already exists' });

  const hashed = await bcrypt.hash(password, 10);
  const user = await User.create({
    name,
    email,
    password: hashed,
    department,
  });

  eventBus.emit(EVENTS.EMPLOYEE_CREATED, { user });

  res.json({
    _id: user._id,
    name: user.name,
    email: user.email,
    department: user.department,
  });
};

// Submit feedback
exports.submitFeedback = async (req, res) => {
  const { rating, comment, givenTo } = req.body;
  const givenBy = req.user.id;

  if (givenBy === givenTo) return res.status(400).json({ msg: 'Cannot give feedback to self' });

  // Check duplicate within 24 hours
  const twentyFourHoursAgo = new Date(Date.now() - 24 * 60 * 60 * 1000);
  const existingFeedback = await Feedback.findOne({
    givenBy,
    givenTo,
    createdAt: { $gte: twentyFourHoursAgo }
  });

  if (existingFeedback) return res.status(400).json({ msg: 'Cannot submit duplicate feedback within 24 hours' });

  const feedback = await Feedback.create({ rating, comment, givenBy, givenTo });

  eventBus.emit(EVENTS.FEEDBACK_SUBMITTED, { feedback });

  res.json(feedback);
};

// Get feedback received by employee
exports.getFeedbackReceived = async (req, res) => {
  const { employeeId } = req.params;
  const feedbacks = await Feedback.find({ givenTo: employeeId }).populate('givenBy', 'name email department');
  res.json(feedbacks);
};

// Get average rating of employee
exports.getAverageRating = async (req, res) => {
  const { employeeId } = req.params;
  const result = await Feedback.aggregate([
    { $match: { givenTo: new mongoose.Types.ObjectId(employeeId) } },
    { $group: { _id: null, averageRating: { $avg: '$rating' } } }
  ]);
  const average = result.length > 0 ? result[0].averageRating : 0;
  res.json({ averageRating: average });
};

// Delete feedback (only giver can delete)
exports.deleteFeedback = async (req, res) => {
  const { feedbackId } = req.params;
  const feedback = await Feedback.findById(feedbackId);
  if (!feedback) return res.status(404).json({ msg: 'Feedback not found' });
  if (feedback.givenBy.toString() !== req.user.id) return res.status(403).json({ msg: 'Only the giver can delete feedback' });
  await Feedback.findByIdAndDelete(feedbackId);
  res.json({ msg: 'Feedback deleted' });
};

// Get all employees
exports.getEmployees = async (req, res) => {
  try {
    const { search } = req.query;
    let query = {};
    
    if (search) {
      query = {
        $or: [
          { name: { $regex: search, $options: 'i' } },
          { email: { $regex: search, $options: 'i' } }
        ]
      };
    }
    
    const employees = await User.find(query).select('_id name email department role');
    res.json(employees);
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};

// Get single employee
exports.getEmployee = async (req, res) => {
  try {
    const { employeeId } = req.params;
    const employee = await User.findById(employeeId).select('_id name email department role');
    
    if (!employee) {
      return res.status(404).json({ msg: 'Employee not found' });
    }
    
    res.json(employee);
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};

// Get feedback given by current user
exports.getFeedbackGiven = async (req, res) => {
  try {
    const userId = req.user.id;
    const feedbacks = await Feedback.find({ givenBy: userId })
      .populate('givenTo', 'name email department')
      .populate('givenBy', 'name email')
      .sort({ createdAt: -1 });
    res.json(feedbacks);
  } catch (error) {
    res.status(500).json({ msg: error.message });
  }
};