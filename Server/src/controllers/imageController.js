const { removeUploadedFile } = require("../middleware/uploadMiddleware")

class ImageController {
  constructor() {
    // Temporary store for testing upload & delete without a database
    this.uploadedImages = []

    // Bind methods so `this` works reliably when passed directly to Express routes
    this.uploadImage = this.uploadImage.bind(this)
    this.getAllImages = this.getAllImages.bind(this)
    this.deleteImage = this.deleteImage.bind(this)
  }

  // POST /api/images/upload
  // Expects multipart/form-data with field name: "imageFile"
  async uploadImage(req, res, next) {
    try {
      if (!req.body?.imageUrl && !req.cloudinaryUpload) {
        return res.status(400).json({
          success: false,
          message: 'Please attach an image file under field name "imageFile".',
        })
      }

      const record = {
        id: req.cloudinaryUpload?.public_id || String(Date.now()),
        imageUrl: req.body.imageUrl,
        publicId: req.cloudinaryUpload?.public_id || null,
        width: req.cloudinaryUpload?.width || null,
        height: req.cloudinaryUpload?.height || null,
        format: req.cloudinaryUpload?.format || null,
        createdAt: new Date().toISOString(),
      }

      this.uploadedImages.push(record)

      return res.status(201).json({
        success: true,
        message: 'Image uploaded to Cloudinary successfully.',
        data: record,
      })
    } catch (error) {
      return next(error)
    }
  }

  // GET /api/images
  getAllImages(_req, res) {
    return res.status(200).json({
      success: true,
      count: this.uploadedImages.length,
      data: this.uploadedImages,
    })
  }

  // DELETE /api/images
  // Accepts { "imageUrl": "https://res.cloudinary.com/..." } or { "publicId": "folder/name" } in body or query
  async deleteImage(req, res, next) {
    try {
      const target =
        req.body?.imageUrl ||
        req.body?.publicId ||
        req.query?.imageUrl ||
        req.query?.publicId

      if (!target) {
        return res.status(400).json({
          success: false,
          message: 'Provide "imageUrl" or "publicId" to delete from Cloudinary.',
        })
      }

      await removeUploadedFile(target)

      const index = this.uploadedImages.findIndex(
        (item) => item.imageUrl === target || item.publicId === target
      )
      if (index !== -1) {
        this.uploadedImages.splice(index, 1)
      }

      return res.status(200).json({
        success: true,
        message: 'Image removed from Cloudinary.',
        target,
      })
    } catch (error) {
      return next(error)
    }
  }
}

module.exports = new ImageController()