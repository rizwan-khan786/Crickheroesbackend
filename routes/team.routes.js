// src/routes/team.routes.js
const express = require('express');
const auth = require('../middleware/auth.middleware');
const multer = require('multer');
const { createTeam, addPlayer, getTeamsByTournament,assignTeamToTournament,getAllTeamsWithPlayers } = require('../controllers/team.controller');

const router = express.Router();

// Multer config for team logos
const storage = multer.diskStorage({
  destination: (req, file, cb) => cb(null, 'uploads/teams/'),
  filename: (req, file, cb) => cb(null, Date.now() + '-' + file.originalname),
});
const upload = multer({ storage });

// Register team under tournament
router.post('/', auth, upload.single('logo'), createTeam);

// Add player to team
router.put('/add-player', auth, addPlayer);

// Assign team to tournament (by admin)
router.put('/assign', auth, assignTeamToTournament);  // assign team to tournament
router.get('/all', getAllTeamsWithPlayers);


// Get all teams by tournament
router.get('/tournament/:tournamentId', auth, getTeamsByTournament);

module.exports = router;
