// src/controllers/team.controller.js
const Team = require('../models/team.model');
const Tournament = require('../models/tournament.model');

// Create Team under a tournament
exports.createTeam = async (req, res) => {
  try {
    const { tournamentId } = req.body;

    // Check if tournament exists
    const tournament = await Tournament.findById(tournamentId);
    if (!tournament)
      return res.status(404).json({ message: 'Tournament not found' });

    // Optional: only allow tournament owner or open registration
    // Link team to tournament
    // const logo = req.files?.logo ? `/uploads/teams/${req.files.logo[0].filename}` : null;
    const logo = req.file ? `/uploads/teams/${req.file.filename}` : null;

    const team = await Team.create({
      ...req.body,
      logo,
      tournament: tournamentId,
      captain: req.user._id,
      createdBy: req.user._id,
    });

    res.status(201).json({ team });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Add player to a team (by captain)
exports.addPlayer = async (req, res) => {
  try {
    const { teamId, name, mobileNo } = req.body;

    const team = await Team.findOne({ _id: teamId, captain: req.user._id });
    if (!team) return res.status(404).json({ message: 'Team not found or unauthorized' });

    team.players.push({ name, mobileNo });
    await team.save();

    res.json({ team });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get all teams in a tournament
exports.getTeamsByTournament = async (req, res) => {
  try {
    const teams = await Team.find({ tournament: req.params.tournamentId }).populate('captain', 'email name');
    res.json({ teams });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
