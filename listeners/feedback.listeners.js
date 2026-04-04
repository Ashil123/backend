const eventBus = require('../events/eventBus');
const EVENTS = require('../events/event');
const Notification = require('../models/Notification');
const Activity = require('../models/Activity');
const User = require('../models/User');

eventBus.on(EVENTS.FEEDBACK_SUBMITTED, async ({ feedback }) => {
  // Get giver's name
  const giver = await User.findById(feedback.givenBy).select('name');

  // Create notification for the recipient
  await Notification.create({
    user: feedback.givenTo,
    message: `You received new feedback from ${giver.name}`,
  });

  // Log activity
  await Activity.create({
    type: 'FEEDBACK_SUBMITTED',
    user: feedback.givenBy,
  });
});

eventBus.on(EVENTS.EMPLOYEE_CREATED, async ({ user }) => {
  // Log activity
  await Activity.create({
    type: 'EMPLOYEE_CREATED',
    user: user._id,
  });
});