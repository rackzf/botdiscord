const { Schema, model } = require('mongoose');

const reminderSchema = new Schema({
  userId: { type: String, required: true },
  channelId: { type: String, required: true },
  message: { type: String, required: true },
  remindAt: { type: Date, required: true },
  createdAt: { type: Date, default: Date.now },
});

module.exports = model('Reminder', reminderSchema);
