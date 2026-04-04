const eventBus = require("../events/eventBus");
const EVENTS = require("../events/event");

eventBus.on(EVENTS.POST_CREATED, async ({ post }) => {
  console.log("📢 Event: POST_CREATED");

  // Example 1: Save activity
  await Activity.create({
    type: "POST_CREATED",
    user: post.user,
  });

  // Example 2: Create notification
  await Notification.create({
    user: post.user,
    message: "Your post is created!",
  });
});