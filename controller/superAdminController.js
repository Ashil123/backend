const User = require('../models/User');
const Feedback = require('../models/Feedback');

exports.getAllEmployeesWithRatings = async (req, res) => {
  try {
    const employees = await User.aggregate([
      {
        $lookup: {
          from: 'feedbacks',
          localField: '_id',
          foreignField: 'givenTo',
          as: 'feedbacks'
        }
      },
      {
        $addFields: {
          averageRating: { $avg: '$feedbacks.rating' },
          feedbackCount: { $size: '$feedbacks' }
        }
      },
      {
        $project: {
          password: 0,
          feedbacks: 0
        }
      },
      {
        $sort: { averageRating: -1, name: 1 }
      }
    ]);
    res.json(employees);
  } catch (error) {
    console.error('Super admin employees fetch error:', error);
    res.status(500).json({ msg: 'Server error' });
  }
};

exports.getSystemStats = async (req, res) => {
  try {
    const totalUsers = await User.countDocuments();
    const totalFeedbacks = await Feedback.countDocuments();
    const averageRatingResult = await Feedback.aggregate([
      { $group: { _id: null, avg: { $avg: '$rating' } } }
    ]);
    const averageRating = averageRatingResult[0]?.avg || 0;

    // Get department-wise stats
    const departmentStats = await User.aggregate([
      {
        $lookup: {
          from: 'feedbacks',
          localField: '_id',
          foreignField: 'givenTo',
          as: 'feedbacks'
        }
      },
      {
        $addFields: {
          averageRating: { $avg: '$feedbacks.rating' }
        }
      },
      {
        $group: {
          _id: '$department',
          employeeCount: { $sum: 1 },
          averageRating: { $avg: '$averageRating' }
        }
      },
      {
        $sort: { averageRating: -1 }
      }
    ]);

    res.json({
      totalUsers,
      totalFeedbacks,
      averageRating: Number(averageRating.toFixed(1)),
      departmentStats
    });
  } catch (error) {
    console.error('Super admin stats fetch error:', error);
    res.status(500).json({ msg: 'Server error' });
  }
};