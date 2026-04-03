const mongoose = require('mongoose');

const inventorySchema = new mongoose.Schema({
  guildId: { type: String, required: true },
  userId: { type: String, required: true },
  items: [
    {
      itemId: String,
      name: String,
      amount: { type: Number, default: 1 },
    },
  ],
});

inventorySchema.index({ guildId: 1, userId: 1 }, { unique: true });

module.exports = mongoose.model('UserInventory', inventorySchema);
