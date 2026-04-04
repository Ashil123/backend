const eventBus = require("../events/eventBus");
const EVENTS = require("../events/event");

eventBus.on(EVENTS.USER_REGISTERED, async ({ user }) => {
  console.log("👤 Event: USER_REGISTERED");

  await Notification.create({
    user: user._id,
    message: "Welcome to the app 🎉",
  });
});