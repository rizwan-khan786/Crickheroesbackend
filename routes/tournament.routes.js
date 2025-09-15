// src/routes/tournament.routes.js
const express = require('express');
const { createTournament, addTeamDetails, addOfficials, getTournament,getMyTournaments } = require('../controllers/tournament.controller');
const auth = require('../middleware/auth.middleware');
const multer = require('multer');

const router = express.Router();


// 📂 Multer config (store in /uploads/tournaments)
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/tournaments/'),
  filename: (req, file, cb) => {
    const uniqueName = Date.now() + '-' + file.originalname;
    cb(null, uniqueName);
  },
});

const upload = multer({ storage });


// Step 1 - Register tournament
// router.post('/', auth, createTournament);
router.post(
  '/',
  auth,
  upload.fields([{ name: 'banner', maxCount: 1 }, { name: 'logo', maxCount: 1 }]),
  createTournament
);

// Step 2 - Add team details
router.put('/:id/team-details', auth, addTeamDetails);

// Step 3 - Add officials
router.put('/:id/officials', auth, addOfficials);



// Get single tournament by ID
router.get('/:id', auth, getTournament);

// Get all tournaments created by logged-in user
router.get('/', auth, getMyTournaments);

module.exports = router;
