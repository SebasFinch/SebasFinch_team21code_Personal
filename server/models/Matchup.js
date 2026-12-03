const mongoose = require('mongoose');

const matchupSchema = new mongoose.Schema(
  {
    providerEventId: {
      type: String,
      required: true,
      unique: true
    },

    homeTeam: {
      type: String,
      required: true
    },

    awayTeam: {
      type: String,
      required: true
    },

    scheduledAt: {
      type: Date,
      required: true
    },

    status: {
      type: String,
      enum: ['scheduled', 'in_progress', 'completed'],
      default: 'scheduled'
    },

    discussionOpensAt: {
      type: Date,
      required: true
    },

    discussionClosesAt: {
      type: Date,
      required: true
    }
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model('Matchup', matchupSchema);
