// Centralize API errors so every endpoint returns a predictable JSON error shape.
function notFound(request, response) { response.status(404).json({ error: 'Route not found.' }) }
function errorHandler(error, request, response, next) {
  if (response.headersSent) return next(error)
  // Convert known database and validation failures into actionable client responses.
  if (error.name === 'ValidationError') return response.status(400).json({ error: error.message })
  if (Number.isInteger(error.status) && error.status >= 400 && error.status < 500) return response.status(error.status).json({ error: error.message })
  if (error.name === 'CastError') return response.status(400).json({ error: 'Invalid record id.' })
  if (error.code === 11000) return response.status(409).json({ error: 'A record with that value already exists.' })
  if (error instanceof SyntaxError && Object.hasOwn(error, 'body')) return response.status(400).json({ error: 'Request body must contain valid JSON.' })
  console.error('Unhandled API request error.', error)
  response.status(500).json({ error: 'An unexpected server error occurred.' })
}
module.exports = { notFound, errorHandler }
