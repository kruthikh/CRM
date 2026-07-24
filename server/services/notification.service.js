const Notification = require('../models/Notification');

exports.create = async (data) => {
  try {
    const payload = { ...data };

    // Map recipientId -> recipient (the model field name)
    if (data.recipientId) {
      payload.recipient = data.recipientId;
      delete payload.recipientId;
    }

    // recipientRole — create a notification for each matching user
    if (data.recipientRole) {
      const User = require('../models/User');
      const roles = Array.isArray(data.recipientRole) ? data.recipientRole : [data.recipientRole];
      delete payload.recipientRole;

      const users = await User.find({ role: { $in: roles }, isActive: true }).select('_id');
      const notifications = await Promise.all(
        users.map(u => Notification.create({ ...payload, recipient: u._id }))
      );
      return notifications;
    }

    if (!payload.recipient) {
      console.error('Notification service: recipient is required');
      return null;
    }

    const notification = await Notification.create(payload);
    return notification;
  } catch (error) {
    console.error('Error creating notification:', error.message);
    return null;
  }
};
