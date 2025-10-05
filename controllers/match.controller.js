// src/controllers/match.controller.js
const Match = require('../models/match.model');
const Tournament = require('../models/tournament.model');
const Team = require('../models/team.model');



exports.getPlayerStats = async (req, res) => {
  try {
    const { matchId, playerId } = req.params;

    const match = await Match.findById(matchId)
      .populate('teamA', 'teamName players')
      .populate('teamB', 'teamName players');

    if (!match) return res.status(404).json({ message: 'Match not found' });

    let totalRuns = 0,
        ballsFaced = 0,
        fours = 0,
        sixes = 0,
        singles = 0,
        wicketsTaken = 0,
        ballsBowled = 0,
        inningsPlayed = 0;

    match.innings.forEach(innings => {
      // Check batsman stats
      const batsmanStat = innings.batsmenStats.find(b => b.player.toString() === playerId);
      if (batsmanStat) {
        totalRuns += batsmanStat.runs;
        ballsFaced += batsmanStat.ballsFaced;
        fours += batsmanStat.fours;
        sixes += batsmanStat.sixes;
        singles += batsmanStat.runs - (batsmanStat.fours*4 + batsmanStat.sixes*6);
        inningsPlayed += 1;
      }

      // Check bowler stats
      const bowlerStat = innings.bowlersStats.find(b => b.player.toString() === playerId);
      if (bowlerStat) {
        wicketsTaken += bowlerStat.wickets;
        ballsBowled += bowlerStat.ballsBowled;
        if (bowlerStat.ballsBowled > 0) inningsPlayed += 1; // count innings bowled
      }
    });

    // Convert balls to overs for bowler
    const oversBowled = ballsBowled > 0 ? Math.floor(ballsBowled/6) + '.' + (ballsBowled%6) : '0.0';

    // Get player name from teams
    const allPlayers = [...match.teamA.players, ...match.teamB.players];
    const player = allPlayers.find(p => p._id.toString() === playerId);

    const result = {
      playerId,
      name: player ? player.name : 'Unknown',
      inningsPlayed,
      batting: {
        runs: totalRuns,
        ballsFaced,
        fours,
        sixes,
        singles
      },
      bowling: {
        overs: oversBowled,
        ballsBowled,
        wicketsTaken
      }
    };

    res.json(result);

  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};
exports.getPlayerLeaderboard = async (req, res) => {
  try {
    const { matchId } = req.params;

    const match = await Match.findById(matchId)
      .populate('teamA', 'teamName players')
      .populate('teamB', 'teamName players');

    if (!match) return res.status(404).json({ message: 'Match not found' });

    // Map to hold player stats
    const playerStatsMap = {};

    // Combine all players from both teams
    const allPlayers = [
      ...match.teamA.players.map(p => ({ ...p.toObject(), teamName: match.teamA.teamName })),
      ...match.teamB.players.map(p => ({ ...p.toObject(), teamName: match.teamB.teamName }))
    ];

    allPlayers.forEach(player => {
      playerStatsMap[player._id.toString()] = {
        name: player.name,
        team: player.teamName,
        runs: 0,
        ballsFaced: 0,
        fours: 0,
        sixes: 0,
        singles: 0,
        ballsBowled: 0,
        oversBowled: '0.0',
        wickets: 0
      };
    });

    // Aggregate stats from all innings
    match.innings.forEach(innings => {
      // Batsmen
      innings.batsmenStats.forEach(b => {
        const stats = playerStatsMap[b.player.toString()];
        if (stats) {
          stats.runs += b.runs;
          stats.ballsFaced += b.ballsFaced;
          stats.fours += b.fours;
          stats.sixes += b.sixes;
          stats.singles += b.runs - (b.fours * 4 + b.sixes * 6);
        }
      });

      // Bowlers
      innings.bowlersStats.forEach(b => {
        const stats = playerStatsMap[b.player.toString()];
        if (stats) {
          stats.ballsBowled += b.ballsBowled;
          stats.oversBowled = Math.floor(stats.ballsBowled / 6) + '.' + (stats.ballsBowled % 6);
          stats.wickets += b.wickets;
        }
      });
    });

    const leaderboard = Object.values(playerStatsMap);

    res.json({ matchId, leaderboard });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Manually fix (create) a match between two teams
exports.fixMatchManually = async (req, res) => {
  try {
    const { tournamentId, teamAId, teamBId, round, date } = req.body;

    // Validate teams and tournament
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament) return res.status(404).json({ message: 'Tournament not found' });

    const teamA = await Team.findById(teamAId);
    const teamB = await Team.findById(teamBId);
    if (!teamA || !teamB)
      return res.status(400).json({ message: 'One or both teams not found' });

    // Prevent duplicate match (same teams in same tournament/round)
    const existingMatch = await Match.findOne({
      tournament: tournamentId,
      teamA: teamAId,
      teamB: teamBId,
      round: round || 1,
    });

    if (existingMatch)
      return res.status(400).json({ message: 'Match already fixed between these teams' });

    const match = new Match({
      tournament: tournamentId,
      teamA: teamAId,
      teamB: teamBId,
      round: round || 1,
      date: date || new Date(),
    });

    await match.save();

    res.status(201).json({
      message: 'Match fixed successfully',
      match,
    });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};

// Get all manually fixed matches (optionally filter by tournament)
// exports.getFixedMatches = async (req, res) => {
//   try {
//     const { tournamentId } = req.query;

//     const filter = tournamentId ? { tournament: tournamentId } : {};

//     const matches = await Match.find(filter)
//       .populate('tournament', 'name')
//       .populate('teamA', 'teamName logo')
//       .populate('teamB', 'teamName logo')
//       .sort({ createdAt: -1 });

//     res.json({ matches });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: 'Server error', error: err.message });
//   }
// };
exports.getFixedMatches = async (req, res) => {
  try {
    const { tournamentId } = req.query;

    const filter = tournamentId ? { tournament: tournamentId } : {};

    const matches = await Match.find(filter)
      .populate('tournament', 'name')
      .populate({
        path: 'teamA',
        select: 'teamName logo players',
        populate: {
          path: 'players', // populate players inside teamA
          select: 'name mobileNo',
        },
      })
      .populate({
        path: 'teamB',
        select: 'teamName logo players',
        populate: {
          path: 'players', // populate players inside teamB
          select: 'name mobileNo',
        },
      })
      .sort({ createdAt: -1 });

    res.json({ matches });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: 'Server error', error: err.message });
  }
};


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

// exports.addBall = async (req, res) => {
//   try {
//     const { matchId, inningsIndex, over, ball, batsmanId, bowlerId, runs, wicket, wicketType, extras } = req.body;

//     const match = await Match.findById(matchId);
//     if (!match) return res.status(404).json({ message: "Match not found" });

//     const innings = match.innings[inningsIndex];
//     if (!innings) return res.status(400).json({ message: "Invalid innings index" });

//     // Add ball
//     const ballData = {
//       over,
//       ball,
//       batsman: batsmanId,
//       bowler: bowlerId,
//       runs,
//       wicket,
//       wicketType,
//       extras,
//     };

//     innings.balls.push(ballData);

//     // Update totals
//     innings.totalRuns += runs || 0;
//     if (wicket) innings.wickets += 1;

//     // Update batsman stats
//     const batsmanStat = innings.batsmenStats.find((p) => p.player.toString() === batsmanId);
//     if (batsmanStat) {
//       batsmanStat.runs += runs || 0;
//       batsmanStat.ballsFaced += 1;
//       if (runs === 4) batsmanStat.fours += 1;
//       if (runs === 6) batsmanStat.sixes += 1;
//       if (wicket) {
//         batsmanStat.isOut = true;
//         batsmanStat.dismissalType = wicketType;
//       }
//     }

//     // Update bowler stats
//     const bowlerStat = innings.bowlersStats.find((p) => p.player.toString() === bowlerId);
//     if (bowlerStat) {
//       bowlerStat.ballsBowled += 1;
//       bowlerStat.runsConceded += runs || 0;
//       if (wicket) bowlerStat.wickets += 1;
//     }

//     await match.save();

//     res.json({ message: "Ball added successfully", match });
//   } catch (err) {
//     console.error(err);
//     res.status(500).json({ message: "Server error", error: err.message });
//   }
// };
exports.addBall = async (req, res) => {
  try {
    const { matchId, inningsIndex, over, ball, batsmanId, bowlerId, runs, wicket, wicketType, extras, battingTeamId, bowlingTeamId } = req.body;

    const match = await Match.findById(matchId);
    if (!match) return res.status(404).json({ message: "Match not found" });

    // Create innings if missing
    if (!match.innings[inningsIndex]) {
      if (!battingTeamId || !bowlingTeamId)
        return res.status(400).json({ message: "battingTeamId and bowlingTeamId required for new innings" });

      match.innings[inningsIndex] = {
        battingTeam: battingTeamId,
        bowlingTeam: bowlingTeamId,
        balls: [],
        totalRuns: 0,
        wickets: 0,
        batsmenStats: [],
        bowlersStats: [],
      };
    }

    const innings = match.innings[inningsIndex];

    // Add ball
    innings.balls.push({ over, ball, batsman: batsmanId, bowler: bowlerId, runs, wicket, wicketType, extras });

    // Update totals
    innings.totalRuns += runs || 0;
    if (wicket) innings.wickets += 1;

    // Update batsman stats
    let batsmanStat = innings.batsmenStats.find(p => p.player.toString() === batsmanId);
    if (!batsmanStat) {
      batsmanStat = { player: batsmanId, runs: 0, ballsFaced: 0, fours: 0, sixes: 0, isOut: false, dismissalType: null };
      innings.batsmenStats.push(batsmanStat);
    }
    batsmanStat.runs += runs || 0;
    batsmanStat.ballsFaced += 1;
    if (runs === 4) batsmanStat.fours += 1;
    if (runs === 6) batsmanStat.sixes += 1;
    if (wicket) {
      batsmanStat.isOut = true;
      batsmanStat.dismissalType = wicketType;
    }

    // Update bowler stats
    let bowlerStat = innings.bowlersStats.find(p => p.player.toString() === bowlerId);
    if (!bowlerStat) {
      bowlerStat = { player: bowlerId, ballsBowled: 0, overs: 0, runsConceded: 0, wickets: 0 };
      innings.bowlersStats.push(bowlerStat);
    }
    bowlerStat.ballsBowled += 1;
    bowlerStat.runsConceded += runs || 0;
    if (wicket) bowlerStat.wickets += 1;
    bowlerStat.overs = Math.floor(bowlerStat.ballsBowled / 6) + (bowlerStat.ballsBowled % 6) / 10; // e.g., 3.2 overs

    // Update match score
    const battingTeam = innings.battingTeam.toString();
    if (battingTeam === match.teamA.toString()) match.scoreA = innings.totalRuns;
    else if (battingTeam === match.teamB.toString()) match.scoreB = innings.totalRuns;

    await match.save();

    // Prepare professional summary
    const summary = {
      totalRuns: innings.totalRuns,
      wickets: innings.wickets,
      overs: innings.balls.length > 0 ? `${Math.floor(innings.balls.length/6)}.${innings.balls.length%6}` : "0.0",
      batsmen: innings.batsmenStats.map(b => ({
        player: b.player,
        runs: b.runs,
        balls: b.ballsFaced,
        fours: b.fours,
        sixes: b.sixes,
        singles: b.runs - (b.fours*4 + b.sixes*6),
        isOut: b.isOut,
        dismissalType: b.dismissalType
      })),
      bowlers: innings.bowlersStats.map(b => ({
        player: b.player,
        overs: b.overs,
        runsConceded: b.runsConceded,
        wickets: b.wickets
      }))
    };

    res.json({ message: "Ball added successfully", match, summary });
  } catch (err) {
    console.error(err);
    res.status(500).json({ message: "Server error", error: err.message });
  }
};

