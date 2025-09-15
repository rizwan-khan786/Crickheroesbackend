// src/routes/match.routes.js
const express = require('express');
const auth = require('../middleware/auth.middleware');
const { generateMatches, updateMatchResult, getPointsTable,getMatchesByTournament } = require('../controllers/match.controller');

const router = express.Router();

// Generate matches automatically (one time)
router.post('/generate', auth, generateMatches);

// Update match result & points table
router.put('/update', auth, updateMatchResult);

// Get points table
router.get('/points/:tournamentId', auth, getPointsTable);

router.get('/tournament/:tournamentId', auth, getMatchesByTournament);


module.exports = router;
