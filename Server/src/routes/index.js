// Mount all feature routers here so app.js does not contain endpoint definitions.
const express = require('express')
const authRoutes = require('./authRoutes')
const healthRoutes = require('./healthRoutes')
const locationRoutes = require('./locationRoutes')
const serviceRoutes = require('./serviceRoutes')
const serviceProviderRoutes = require('./serviceProviderRoutes')

const router = express.Router()

router.use('/health', healthRoutes)
router.use('/location',locationRoutes )
router.use('/service',serviceRoutes )
router.use('/auth', authRoutes)
router.use('/service-providers',serviceProviderRoutes)

router.use((request, response) => response.status(404).json({ error: 'API route not found.' }))

module.exports = router
