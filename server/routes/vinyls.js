const express = require('express');
const router = express.Router();
const vinylsController = require('../controllers/vinylsController');


// Create a new vinyl
router.post('/', vinylsController.addVinyl);

// Get all vinyls of a user
router.get('/me', vinylsController.getUserVinyls);

// Get vinyl by ID
router.get('/:id', vinylsController.getVinylById);

// Update vinyl
router.put('/:id', vinylsController.updateVinyl);

// Delete vinyl
router.delete('/:id', vinylsController.deleteVinyl);

module.exports = router;

