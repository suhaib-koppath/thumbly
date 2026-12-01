const mongoose = require('mongoose');

/**
 * Mongoose schema representing a user or guest suggestion.
 */
const suggestionSchema = new mongoose.Schema(
  {
    // Main suggestion subject sent from the frontend
    subject: {
      type: String,
      trim: true,
      default: '',
    },
    // Main suggestion text sent from the frontend
    message: {
      type: String,
      trim: true,
      default: '',
    },
    // Suggestion status value sent from or managed on the frontend (e.g., 'pending', 'reviewed', 'open')
    status: {
      type: String,
      trim: true,
      default: 'pending',
    },
    // Identifies whether the suggestion came from a logged-in user or a guest
    senderType: {
      type: String,
      enum: ['logged_user', 'guest'],
      default: 'logged_user',
    },
    // Linked User document ID when submitted by a logged-in user; null for guests
    userId: {
      type: mongoose.Schema.Types.ObjectId,
      ref: 'User',
      default: null,
    },
    // Tracks whether an admin/reviewer has read the suggestion
    isRead: {
      type: Boolean,
      default: false,
    },
    // Marks particularly helpful or high-quality suggestions
    isHighlighted: {
      type: Boolean,
      default: false,
    },
  },
  {
    // Automatically maintain createdAt and updatedAt timestamps
    timestamps: true,
  }
);

const Suggestion = mongoose.model('Suggestion', suggestionSchema);

module.exports = Suggestion;