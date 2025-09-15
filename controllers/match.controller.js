// src/controllers/match.controller.js
const Match = require('../models/match.model');
const Tournament = require('../models/tournament.model');
const Team = require('../models/team.model');

// Generate matches automatically (round-robin)
// exports.generateMatches = async (req, res) => {
//   const { tournamentId } = req.body;
//   const tournament = await Tournament.findById(tournamentId);
//   if (!tournament) return res.status(404).json({ message: 'Tournament not found' });

//   const teams = await Team.find({ tournament: tournamentId });
//   if (teams.length < 2) return res.status(400).json({ message: 'Not enough teams' });

//   // Check if matches already generated
//   const existingMatches = await Match.find({ tournament: tournamentId });
//   if (existingMatches.length > 0) return res.status(400).json({ message: 'Matches already generated' });

//   const matches = [];
//   for (let i = 0; i < teams.length; i++) {
//     for (let j = i + 1; j < teams.length; j++) {
//       matches.push({
//         tournament: tournamentId,
//         teamA: teams[i]._id,
//         teamB: teams[j]._id,
//       });
//     }
//   }

//   const createdMatches = await Match.insertMany(matches);
//   res.json({ matches: createdMatches });
// };

// exports.generateMatches = async (req, res) => {
//     try {
//     const { tournamentId } = req.body;
//     const tournament = await Tournament.findById(tournamentId);
//     if (!tournament) return res.status(404).json({ message: 'Tournament not found' });

//     const teams = await Team.find({ tournament: tournamentId });
//     if (teams.length < 2) return res.status(400).json({ message: 'Not enough teams' });

//     // Ensure number of teams is power of 2
//     const nextPowerOfTwo = 2 ** Math.ceil(Math.log2(teams.length));
//     while (teams.length < nextPowerOfTwo) {
//       teams.push(null); // bye
//     }

//     let round = 1;
//     let matches = [];
//     for (let i = 0; i < teams.length; i += 2) {
//       matches.push({
//         tournament: tournamentId,
//         teamA: teams[i]?._id || null,
//         teamB: teams[i + 1]?._id || null,
//         round,
//       });
//     }

//     const createdMatches = await Match.insertMany(matches);
//     res.json({ message: 'Knockout matches generated', matches: createdMatches });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: 'Server error', error: err.message });
//   }
// };
exports.generateMatches = async (req, res) => {
  try {
    const { tournamentId } = req.body;
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) return res.status(404).json({ message: 'Tournament not found' });

    const teams = await Team.find({ tournament: tournamentId });
    if (teams.length < 2) return res.status(400).json({ message: 'Not enough teams' });

    let round = 1;
    let matches = [];

    // Pair teams in order for first round
    for (let i = 0; i < teams.length; i += 2) {
      const teamA = teams[i];
      const teamB = teams[i + 1] || null; // bye if odd number

      // If only one team (bye), skip creating match
      if (!teamB) continue;

      matches.push({
        tournament: tournamentId,
        teamA: teamA._id,
        teamB: teamB._id,
        round,
      });
    }

    const createdMatches = await Match.insertMany(matches);
    res.json({ message: 'Knockout matches generated', matches: createdMatches });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Update match result & update points table
// exports.updateMatchResult = async (req, res) => {
//   try {
//     const { matchId, scoreA, scoreB } = req.body;

//     const match = await Match.findById(matchId)
//       .populate('teamA', 'teamName logo')
//       .populate('teamB', 'teamName logo');
//     if (!match) return res.status(404).json({ message: 'Match not found' });
//     if (match.isPlayed) return res.status(400).json({ message: 'Match already played' });

//     // Update match score & winner
//     match.scoreA = scoreA;
//     match.scoreB = scoreB;
//     match.isPlayed = true;
//     match.winner =
//       scoreA > scoreB ? match.teamA._id : scoreB > scoreA ? match.teamB._id : null;
//     await match.save();

//     // Update tournament points table
//     const tournament = await Tournament.findById(match.tournament).populate(
//       'pointsTable.team',
//       'teamName logo'
//     );
//     if (!tournament.pointsTable) tournament.pointsTable = [];

//     const updateTeamStats = (teamObj, won = 0, lost = 0) => {
//       let teamEntry = tournament.pointsTable.find(
//         (p) => p.team._id.toString() === teamObj._id.toString()
//       );
//       if (!teamEntry) {
//         teamEntry = {
//           team: teamObj,
//           played: 0,
//           won: 0,
//           lost: 0,
//           points: 0,
//           netRunRate: 0,
//         };
//         tournament.pointsTable.push(teamEntry);
//       }
//       teamEntry.played += 1;
//       teamEntry.won += won;
//       teamEntry.lost += lost;
//       teamEntry.points += won * 2; // 2 points per win
//     };

//     if (match.winner) {
//       // There is a winner
//       updateTeamStats(
//         match.teamA,
//         match.winner.toString() === match.teamA._id.toString() ? 1 : 0,
//         match.winner.toString() === match.teamA._id.toString() ? 0 : 1
//       );
//       updateTeamStats(
//         match.teamB,
//         match.winner.toString() === match.teamB._id.toString() ? 1 : 0,
//         match.winner.toString() === match.teamB._id.toString() ? 0 : 1
//       );
//     } else {
//       // Draw
//       updateTeamStats(match.teamA, 0, 0);
//       updateTeamStats(match.teamB, 0, 0);
//     }

//     await tournament.save();

//     res.json({ match, pointsTable: tournament.pointsTable });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: 'Server error', error: err.message });
//   }
// };
exports.updateMatchResult = async (req, res) => {
  try {
    const { matchId, scoreA, scoreB } = req.body;

    // Fetch match with team details
    const match = await Match.findById(matchId)
      .populate('teamA', 'teamName logo')
      .populate('teamB', 'teamName logo');
    if (!match) return res.status(404).json({ message: 'Match not found' });
    if (match.isPlayed) return res.status(400).json({ message: 'Match already played' });

    // Update match scores
    match.scoreA = scoreA;
    match.scoreB = scoreB;
    match.isPlayed = true;
    match.winner =
      scoreA > scoreB ? match.teamA._id : scoreB > scoreA ? match.teamB._id : null;

    await match.save();

    // Fetch tournament and points table
    const tournament = await Tournament.findById(match.tournament).populate('pointsTable.team', 'teamName logo');

    if (!tournament.pointsTable) tournament.pointsTable = [];

    // Function to update team stats
    const updateTeamStats = (teamObj, won = 0, lost = 0) => {
      let teamEntry = tournament.pointsTable.find(
        (p) => p.team._id.toString() === teamObj._id.toString()
      );
      if (!teamEntry) {
        teamEntry = {
          team: teamObj,
          played: 0,
          won: 0,
          lost: 0,
          points: 0,
          netRunRate: 0,
        };
        tournament.pointsTable.push(teamEntry);
      }
      teamEntry.played += 1;
      teamEntry.won += won;
      teamEntry.lost += lost;
      teamEntry.points += won * 2; // 2 points per win
    };

    // Update points based on winner
    if (match.winner) {
      updateTeamStats(
        match.teamA,
        match.winner.toString() === match.teamA._id.toString() ? 1 : 0,
        match.winner.toString() === match.teamA._id.toString() ? 0 : 1
      );
      updateTeamStats(
        match.teamB,
        match.winner.toString() === match.teamB._id.toString() ? 1 : 0,
        match.winner.toString() === match.teamB._id.toString() ? 0 : 1
      );
    } else {
      // Draw
      updateTeamStats(match.teamA, 0, 0);
      updateTeamStats(match.teamB, 0, 0);
    }

    await tournament.save();

    res.json({ match, pointsTable: tournament.pointsTable });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};



// Get points table
exports.getPointsTable = async (req, res) => {
  const tournament = await Tournament.findById(req.params.tournamentId).populate('pointsTable.team', 'teamName logo');
  if (!tournament) return res.status(404).json({ message: 'Tournament not found' });

  res.json({ pointsTable: tournament.pointsTable });
};


// Get all matches of a tournament
exports.getMatchesByTournament = async (req, res) => {
  try {
    const matches = await Match.find({ tournament: req.params.tournamentId })
      .populate('teamA', 'teamName logo')
      .populate('teamB', 'teamName logo');
    res.json({ matches });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
