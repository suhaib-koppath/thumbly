// Health endpoint lets deployment tools check API availability and database state.
const express = require('express')
const { isDatabaseConnected } = require('../config/database')

const router = express.Router()
router.get('/', (request, response) => {
  response.json({
    status: 'ok',
    service: 'service-provider-api',
    databaseConnected: isDatabaseConnected(),
  })
})

module.exports = router
