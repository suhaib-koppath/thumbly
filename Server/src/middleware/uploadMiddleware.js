const multer = require('multer')
const { cloudinary, CLOUDINARY_FOLDER } = require('../config/cloudinary')

// Keep uploaded files in memory so they can be streamed straight to Cloudinary.
const storage = multer.memoryStorage()

function imageOnly(_request, file, callback) {
  if (!file.mimetype || !file.mimetype.startsWith('image/')) {
    return callback(new Error('Only image files are allowed.'))
  }
  callback(null, true)
}

const uploadImage = multer({
  storage,
  fileFilter: imageOnly,
  limits: { fileSize: 5 * 1024 * 1024 },
})

module.exports = { uploadImage }

// Upload a file buffer to Cloudinary and return the upload result.
function uploadBufferToCloudinary(fileBuffer, folder = CLOUDINARY_FOLDER) {
  return new Promise((resolve, reject) => {
    const uploadStream = cloudinary.uploader.upload_stream(
      {
        folder,
        resource_type: 'image',
      },
      (error, result) => {
        if (error) return reject(error)
        return resolve(result)
      }
    )

    uploadStream.end(fileBuffer)
  })
}

// Extract Cloudinary public_id (including folder path) from a URL or public_id string.
function extractCloudinaryPublicId(value) {
  if (!value || typeof value !== 'string') return null

  const trimmed = value.trim()
  if (!trimmed) return null

  // If a plain public_id was passed without http(s)
  if (!/^https?:\/\//i.test(trimmed)) {
    return trimmed.replace(/\.[^/.]+$/, '')
  }

  try {
    const parsed = new URL(trimmed)
    if (!parsed.hostname.includes('cloudinary.com')) {
      return null
    }

    // Example path: /<cloud_name>/image/upload/v123456789/folder/filename.jpg
    const uploadMarker = '/upload/'
    const markerIndex = parsed.pathname.indexOf(uploadMarker)
    if (markerIndex === -1) return null

    let publicIdPath = parsed.pathname.slice(markerIndex + uploadMarker.length)

    // Strip transformation segments if present (e.g., w_500,h_500,c_fill/)
    // Version segment looks like `v1700000000/`
    const versionMatch = publicIdPath.match(/(?:^|\/)v\d+\/(.+)$/)
    if (versionMatch && versionMatch[1]) {
      publicIdPath = versionMatch[1]
    }

    // Remove file extension
    return publicIdPath.replace(/\.[^/.]+$/, '')
  } catch (_error) {
    return null
  }
}

// Attach the uploaded Cloudinary image URL to a model field before the controller runs.
function attachUploadedImage(fieldName) {
  return (request, response, next) => {
    uploadImage.single('imageFile')(request, response, async (error) => {
      if (error) return next(error)

      try {
        if (request.file && request.file.buffer) {
          const uploadResult = await uploadBufferToCloudinary(request.file.buffer)
          request.body = request.body || {}
          request.body[fieldName] = uploadResult.secure_url
          request.cloudinaryUpload = uploadResult
        }
        return next()
      } catch (uploadError) {
        return next(uploadError)
      }
    })
  }
}

// Backwards-compatible middleware used by provider applications.
async function attachImageUrl(request, response, next) {
  return attachUploadedImage('imageUrl')(request, response, next)
}

module.exports.attachUploadedImage = attachUploadedImage
module.exports.attachImageUrl = attachImageUrl

// Remove only files hosted on Cloudinary when deleting or replacing an image.
async function removeUploadedFile(value) {
  if (!value) return

  const publicId = extractCloudinaryPublicId(String(value))
  if (!publicId) return

  try {
    await cloudinary.uploader.destroy(publicId, { resource_type: 'image' })
  } catch (error) {
    console.error('Could not remove image from Cloudinary.', error)
  }
}

module.exports.removeUploadedFile = removeUploadedFile