// src/routes/match.routes.js
const express = require('express');
const auth = require('../middleware/auth.middleware');
const { generateMatches, updateMatchResult, getPointsTable,getMatchesByTournament,fixMatchManually,getFixedMatches,addBall,
    getPlayerStats,getPlayerLeaderboard
 } = require('../controllers/match.controller');

const router = express.Router();

// Generate matches automatically (one time)
router.post('/generate', auth, generateMatches);

// Update match result & points table
router.put('/update', auth, updateMatchResult);

// Get points table
router.get('/points/:tournamentId',  getPointsTable);

router.get('/tournament/:tournamentId', auth, getMatchesByTournament);

// New manual fixing routes
router.post('/fix', auth,fixMatchManually);
router.get('/fixed', auth,getFixedMatches);
router.post('/ball', auth, addBall);

router.get('/:matchId/player/:playerId',getPlayerStats);
router.get('/:matchId/players', getPlayerLeaderboard);



module.exports = router;
