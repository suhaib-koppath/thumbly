const fs = require('fs')
const path = require('path')
const multer = require('multer')

const uploadDirectory = path.join(__dirname, '..', '..', 'upload')
fs.mkdirSync(uploadDirectory, { recursive: true })

const storage = multer.diskStorage({
  destination: (_request, _file, callback) => callback(null, uploadDirectory),
  filename: (_request, file, callback) => {
    const extension = path.extname(file.originalname).toLowerCase()
    callback(null, `${Date.now()}-${require('crypto').randomUUID()}${extension}`)
  },
})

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

// Attach the public image URL to a model field before the controller runs.
function attachUploadedImage(fieldName) {
  return (request, response, next) => {
    uploadImage.single('imageFile')(request, response, (error) => {
      if (error) return next(error)
      if (request.file) {
        request.body = request.body || {}
        request.body[fieldName] = `/uploads/${request.file.filename}`
      }
      next()
    })
  }
}

// Backwards-compatible middleware used by provider applications.
async function attachImageUrl(request, response, next) {
  return  attachUploadedImage('imageUrl')(request, response, next)
}

module.exports.attachUploadedImage = attachUploadedImage
module.exports.attachImageUrl = attachImageUrl

// Remove only files managed by this application's upload directory.
async function removeUploadedFile(value) {
  if (!value) return

  let pathname = String(value)
  try {
    pathname = new URL(pathname, 'http://localhost').pathname
  } catch (_error) {
    return
  }

  const uploadPrefix = '/uploads/'
  if (!pathname.toLowerCase().startsWith(uploadPrefix)) return

  const filename = path.basename(decodeURIComponent(pathname))
  if (!filename || filename === '.' || filename === '..') return

  const target = path.resolve(uploadDirectory, filename)
  const uploadRoot = `${path.resolve(uploadDirectory)}${path.sep}`
  if (!target.startsWith(uploadRoot)) return

  try {
    await fs.promises.unlink(target)
  } catch (error) {
    if (error.code !== 'ENOENT') console.error('Could not remove uploaded image.', error)
  }
}

module.exports.removeUploadedFile = removeUploadedFile
