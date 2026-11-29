const mongoose = require('mongoose');

const conversationSchema = new mongoose.Schema(
  {
    type: {
      type: String,
      enum: ['direct', 'group'],
      required: true
    },

    participants: {
      type: [{
        type: mongoose.Schema.Types.ObjectId,
        ref: 'User'
      }],

      required: true,
      validate: {
        validator: function (participants) {
          return participants.length >= 2 &&
            new Set(participants.map(String)).size === participants.length;
        },

        message: 'A conversation requires at least two unique participants'
      }
    },

    name: {
      type: String,
      trim: true,
      maxlength: 80
    },

    createdBy: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      required: true
    },

    directKey: {
      type: String,
      unique: true,
      sparse: true
    }
  },

  {
    timestamps: true
  }
);

module.exports = mongoose.model('Conversation', conversationSchema);
