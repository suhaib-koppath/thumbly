const SuggestionRepository = require("../repositories/SuggestionRepository.js");

/**
 * Controller class managing HTTP handlers for suggestion workflows.
 */
class SuggestionController {
  constructor() {
    // Bind controller methods so Express can invoke them directly without losing `this`
    this.createSuggestion = this.createSuggestion.bind(this);
    this.getAllSuggestions = this.getAllSuggestions.bind(this);
    this.getSuggestionById = this.getSuggestionById.bind(this);
    this.updateSuggestion = this.updateSuggestion.bind(this);
    this.markSuggestionAsRead = this.markSuggestionAsRead.bind(this);
    this.toggleHighlightSuggestion = this.toggleHighlightSuggestion.bind(this);
    this.deleteSuggestion = this.deleteSuggestion.bind(this);
  }

  /**
   * Creates a new suggestion using `message` and `status` from the request body
   * and attaches `senderType` and `userId` from `req.authContext`.
   */
  async createSuggestion(req, res) {
    try {
      const { message, status } = req.body;
      const authContext = req.authStatus || {
        isLoggedIn: false,
        senderType: 'guest',
        userId: null,
      };

      const payload = {
        message,
        status: status || 'pending',
        senderType: authContext.senderType || null,
        userId: authContext.isLoggedIn ? authContext.userId : null,
      };

      const createdSuggestion = await SuggestionRepository.create(payload);

      return res.status(201).json({
        success: true,
        message: 'Suggestion submitted successfully.',
        senderType: authContext.senderType,
        data: createdSuggestion,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to create suggestion.',
        error: error.message,
      });
    }
  }

  /**
   * Fetches all suggestions, optionally filtered by `isRead`, `isHighlighted`, `status`, or `senderType`.
   */
  async getAllSuggestions(req, res) {
    try {
      const filter = {};

      if (req.query.isRead !== undefined) {
        filter.isRead = req.query.isRead === 'true';
      }
      if (req.query.isHighlighted !== undefined) {
        filter.isHighlighted = req.query.isHighlighted === 'true';
      }
      if (req.query.status) {
        filter.status = req.query.status;
      }
      if (req.query.senderType) {
        filter.senderType = req.query.senderType;
      }

      const suggestions = await SuggestionRepository.findAll(filter);

      return res.status(200).json({
        success: true,
        count: suggestions.length,
        data: suggestions,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to retrieve suggestions.',
        error: error.message,
      });
    }
  }

  /**
   * Fetches a single suggestion by its ID and marks it as read when viewed.
   */
  async getSuggestionById(req, res) {
    try {
      const { id } = req.params;
      const suggestion = await SuggestionRepository.findById(id);

      if (!suggestion) {
        return res.status(404).json({
          success: false,
          message: 'Suggestion not found.',
        });
      }

      // Automatically mark suggestion as read when fetched individually
      const updatedSuggestion = !suggestion.isRead
        ? await SuggestionRepository.markAsRead(id, true)
        : suggestion;

      return res.status(200).json({
        success: true,
        data: updatedSuggestion,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to fetch suggestion.',
        error: error.message,
      });
    }
  }

  /**
   * Updates suggestion fields such as `message`, `status`, `isRead`, or `isHighlighted`.
   */
  async updateSuggestion(req, res) {
    try {
      const { id } = req.params;
      const { message, status, isRead, isHighlighted } = req.body;

      const updateData = {};
      if (message !== undefined) updateData.message = message;
      if (status !== undefined) updateData.status = status;
      if (isRead !== undefined) updateData.isRead = isRead;
      if (isHighlighted !== undefined) updateData.isHighlighted = isHighlighted;

      const updatedSuggestion = await SuggestionRepository.updateById(id, updateData);

      if (!updatedSuggestion) {
        return res.status(404).json({
          success: false,
          message: 'Suggestion not found.',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Suggestion updated successfully.',
        data: updatedSuggestion,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update suggestion.',
        error: error.message,
      });
    }
  }

  /**
   * Explicitly marks a suggestion as read (or toggles/sets `isRead`).
   */
  async markSuggestionAsRead(req, res) {
    try {
      const { id } = req.params;
      const isRead = req.body?.isRead !== undefined ? Boolean(req.body.isRead) : true;

      const updatedSuggestion = await SuggestionRepository.markAsRead(id, isRead);

      if (!updatedSuggestion) {
        return res.status(404).json({
          success: false,
          message: 'Suggestion not found.',
        });
      }

      return res.status(200).json({
        success: true,
        message: isRead ? 'Suggestion marked as read.' : 'Suggestion marked as unread.',
        data: updatedSuggestion,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update read status.',
        error: error.message,
      });
    }
  }

  /**
   * Marks or unmarks a suggestion as a good/highlighted suggestion.
   */
  async toggleHighlightSuggestion(req, res) {
    try {
      const { id } = req.params;
      const existing = await SuggestionRepository.findById(id);

      if (!existing) {
        return res.status(404).json({
          success: false,
          message: 'Suggestion not found.',
        });
      }

      // Use explicit boolean from request body if provided, otherwise toggle current state
      const nextHighlightState =
        req.body?.isHighlighted !== undefined
          ? Boolean(req.body.isHighlighted)
          : !existing.isHighlighted;

      const updatedSuggestion = await SuggestionRepository.setHighlightStatus(
        id,
        nextHighlightState
      );

      return res.status(200).json({
        success: true,
        message: nextHighlightState
          ? 'Suggestion marked as a good suggestion.'
          : 'Suggestion highlight removed.',
        data: updatedSuggestion,
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to update highlight mark.',
        error: error.message,
      });
    }
  }

  /**
   * Deletes a suggestion by its ID.
   */
  async deleteSuggestion(req, res) {
    try {
      const { id } = req.params;
      const deletedSuggestion = await SuggestionRepository.deleteById(id);

      if (!deletedSuggestion) {
        return res.status(404).json({
          success: false,
          message: 'Suggestion not found.',
        });
      }

      return res.status(200).json({
        success: true,
        message: 'Suggestion deleted successfully.',
      });
    } catch (error) {
      return res.status(500).json({
        success: false,
        message: 'Failed to delete suggestion.',
        error: error.message,
      });
    }
  }
}

module.exports = new SuggestionController();