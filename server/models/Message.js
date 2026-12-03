const mongoose = require('mongoose');

const messageSchema = new mongoose.Schema(
  {
    matchup: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'Matchup',
      required: true,
      index: true
    },

    sender: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    content: {
      type: String,
      required: true,
      trim: true,
      minlength: 1,
      maxlength: 2000
    }
  },
  {
    timestamps: true
  }
);

messageSchema.index({
  matchup: 1,
  createdAt: 1
});

module.exports = mongoose.model('Message', messageSchema);
