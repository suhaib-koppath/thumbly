// Configure Express middleware and mount the route tree; endpoint paths live in src/routes.
const cors = require('cors')
const express = require('express')
const helmet = require('helmet')
const path = require('path')
const { errorHandler, notFound } = require('./src/middleware/errorMiddleware')
const apiRoutes = require('./src/routes')

const app = express()
const origins = (process.env.FRONTEND_URL || 'http://localhost:5173').split(',').map((origin) => origin.trim())

app.use(
  helmet({
    crossOriginResourcePolicy: { policy: "cross-origin" },
  })
);
app.use(cors({ origin: origins }))
app.use(express.json({ limit: '1mb' }))
// Uploaded images are served from /uploads/<filename>.
app.use('/uploads', express.static(path.join(__dirname, 'upload')))

app.use('/api', apiRoutes)
app.use(notFound)
app.use(errorHandler)

module.exports = app
