// src/routes/tournament.routes.js
const express = require('express');
const { createTournament, addTeamDetails, addOfficials,getAllTournamentsPublic,
   getTournament,getMyTournaments,
  addOfficial,
  getAllOfficials,
  hireOfficialsForTournament, } = require('../controllers/tournament.controller');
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

router.get('/', getAllTournamentsPublic);



// Add a new official
router.post('/off', addOfficial);

// Get all available officials
router.get('/off', getAllOfficials);

// Hire officials for a specific tournament
router.put('/hire/:tournamentId', hireOfficialsForTournament);

// Step 2 - Add team details
router.put('/:id/team-details', auth, addTeamDetails);

// Step 3 - Add officials
router.put('/:id/officials', auth, addOfficials);



// Get single tournament by ID
router.get('/:id', auth, getTournament);

// Get all tournaments created by logged-in user
router.get('/', auth, getMyTournaments);

module.exports = router;
