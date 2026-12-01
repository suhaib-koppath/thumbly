const Suggestion = require("../models/Suggestion");

/**
 * Repository class encapsulating database operations for Suggestion documents.
 */
class SuggestionRepository {
  /**
   * Creates and persists a new suggestion document.
   *
   * @param {Object} suggestionData - Fields for the new suggestion
   * @returns {Promise<Object>} Newly created suggestion document
   */
  async create(suggestionData) {
    const suggestion = new Suggestion(suggestionData);
    return await suggestion.save();
  }

  /**
   * Retrieves all suggestions sorted newest first, populating linked user details when available.
   *
   * @param {Object} [filter={}] - Optional MongoDB filter object
   * @returns {Promise<Array<Object>>} List of suggestion documents
   */
  async findAll(filter = {}) {
    return await Suggestion.find(filter)
      .populate('userId', 'name email username')
      .sort({ createdAt: -1 });
  }

  /**
   * Retrieves a single suggestion by ID and populates linked user details if present.
   *
   * @param {string} id - MongoDB ObjectId of the suggestion
   * @returns {Promise<Object|null>} Found suggestion document or null
   */
  async findById(id) {
    return await Suggestion.findById(id).populate('userId', 'name email username');
  }

  /**
   * Updates a suggestion document by ID with the provided fields.
   *
   * @param {string} id - MongoDB ObjectId of the suggestion
   * @param {Object} updateData - Fields to update
   * @returns {Promise<Object|null>} Updated suggestion document or null
   */
  async updateById(id, updateData) {
    return await Suggestion.findByIdAndUpdate(id, updateData, {
      new: true,
      runValidators: true,
    }).populate('userId', 'name email username');
  }

  /**
   * Marks a suggestion as read (or sets a specific read boolean state).
   *
   * @param {string} id - MongoDB ObjectId of the suggestion
   * @param {boolean} [isRead=true] - Read state to apply
   * @returns {Promise<Object|null>} Updated suggestion document or null
   */
  async markAsRead(id, isRead = true) {
    return await Suggestion.findByIdAndUpdate(
      id,
      { isRead },
      { new: true, runValidators: true }
    ).populate('userId', 'name email username');
  }

  /**
   * Marks or unmarks a suggestion as a good/highlighted suggestion.
   *
   * @param {string} id - MongoDB ObjectId of the suggestion
   * @param {boolean} isHighlighted - Highlight flag value
   * @returns {Promise<Object|null>} Updated suggestion document or null
   */
  async setHighlightStatus(id, isHighlighted) {
    return await Suggestion.findByIdAndUpdate(
      id,
      { isHighlighted },
      { new: true, runValidators: true }
    ).populate('userId', 'name email username');
  }

  /**
   * Deletes a suggestion document by ID.
   *
   * @param {string} id - MongoDB ObjectId of the suggestion
   * @returns {Promise<Object|null>} Deleted suggestion document or null
   */
  async deleteById(id) {
    return await Suggestion.findByIdAndDelete(id);
  }
}

module.exports = new SuggestionRepository();