const express = require('express');
const { createNewLocation, getAllLocations, getSingleLocationById, updateLocationById, partiallyUpdateByid, deleteLocationById } = require('../controllers/locationController');
const router = express.Router();

// GET all locations
router.get('/', getAllLocations);
// GET a single location by ID
router.get('/:id',getSingleLocationById);
// POST create a new location
router.post('/', createNewLocation);
// PUT replace an existing location by ID
router.put('/:id', updateLocationById);
// PATCH partially update an existing location by ID
router.patch('/:id', partiallyUpdateByid);
// DELETE remove a location by ID
router.delete('/:id', deleteLocationById);
// Export router for use in app.js or server.js
module.exports = router;