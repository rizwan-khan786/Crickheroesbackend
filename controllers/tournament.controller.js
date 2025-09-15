// src/controllers/tournament.controller.js
const Tournament = require('../models/tournament.model');

// Step 1 - Register Tournament
exports.createTournament = async (req, res) => {
  try {
    const banner = req.files?.banner ? `/uploads/tournaments/${req.files.banner[0].filename}` : null;
    const logo = req.files?.logo ? `/uploads/tournaments/${req.files.logo[0].filename}` : null;

    const tournament = await Tournament.create({
      ...req.body,
      banner,
      logo,
      createdBy: req.user._id,
    });

    res.status(201).json({ tournament });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Step 2 - Add Team Details
exports.addTeamDetails = async (req, res) => {
  try {
    const tournament = await Tournament.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      { $set: req.body },
      { new: true }
    );
    if (!tournament)
      return res.status(404).json({ message: 'Tournament not found or unauthorized' });
    res.json({ tournament });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Step 3 - Add Officials
exports.addOfficials = async (req, res) => {
  try {
    const tournament = await Tournament.findOneAndUpdate(
      { _id: req.params.id, createdBy: req.user._id },
      { $push: { officials: { ...req.body } } },
      { new: true }
    );
    if (!tournament)
      return res.status(404).json({ message: 'Tournament not found or unauthorized' });
    res.json({ tournament });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// Get Tournament by ID (only if owner)
exports.getTournament = async (req, res) => {
  try {
    const tournament = await Tournament.findOne({
      _id: req.params.id,
      createdBy: req.user._id,
    });
    if (!tournament) return res.status(404).json({ message: 'Tournament not found' });
    res.json({ tournament });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};

// 📌 Get all tournaments created by logged-in user
exports.getMyTournaments = async (req, res) => {
  try {
    const tournaments = await Tournament.find({ createdBy: req.user._id }).sort({ createdAt: -1 });
    res.json({ tournaments });
  } catch (err) {
    res.status(400).json({ error: err.message });
  }
};
