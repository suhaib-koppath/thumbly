const express = require('express')
const imageController = require('../controllers/imageController')
const { attachImageUrl } = require('../middleware/uploadMiddleware')
const { requireAuth, requireAdmin } = require('../middleware/authMiddleware')

const router = express.Router()

// Upload image (form-data key: imageFile)
router.post('/upload', requireAuth,requireAdmin,attachImageUrl, imageController.uploadImage)

// List uploaded images (for testing)
router.get('/', imageController.getAllImages)

// Delete image from Cloudinary (body: { imageUrl } or { publicId })
router.delete('/', requireAuth,requireAdmin,attachImageUrl, imageController.deleteImage)

module.exports = router