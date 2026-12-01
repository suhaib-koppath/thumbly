const express = require('express');
const checkUserStatus = require('../middleware/checkUserStatus');
const SuggestionController = require('../controllers/SuggestionController');
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware');
const router = express.Router();

// Create a new suggestion (checks login status first so logged-in user or guest is recorded)
router.post('/', checkUserStatus, SuggestionController.createSuggestion);

router.use(requireAuth,requireAdmin)

// Get all suggestions with optional query filters (status, isRead, isHighlighted, senderType)
router.get('/', SuggestionController.getAllSuggestions);

// Get a single suggestion by ID and mark it as read
router.get('/:id', SuggestionController.getSuggestionById);

// Update a suggestion's fields
router.put('/:id', SuggestionController.updateSuggestion);

// Mark a suggestion as read or unread
router.patch('/:id/read', SuggestionController.markSuggestionAsRead);

// Mark or unmark a suggestion as a good/highlighted suggestion
router.patch('/:id/highlight', SuggestionController.toggleHighlightSuggestion);

// Delete a suggestion by ID
router.delete('/:id', SuggestionController.deleteSuggestion);

module.exports = router;