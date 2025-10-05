// src/controllers/tournament.controller.js
const Tournament = require('../models/tournament.model');
const Official = require('../models/official.model');


// ✅ Add a new official
exports.addOfficial = async (req, res) => {
  try {
    const { name, role, experience, costPerMatch } = req.body;

    const official = await Official.create({ name, role, experience, costPerMatch });

    res.status(201).json({
      success: true,
      message: 'Official added successfully',
      official,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to add official',
      error: err.message,
    });
  }
};

// ✅ Get all officials (public)
// exports.getAllOfficials = async (req, res) => {
//   try {
//     const officials = await Official.find({ available: true }).sort({ role: 1, name: 1 });
//     res.status(200).json({
//       success: true,
//       total: officials.length,
//       officials,
//     });
//   } catch (err) {
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch officials',
//       error: err.message,
//     });
//   }
// };
exports.getAllOfficials = async (req, res) => {
  try {
    // Fetch all officials without filtering by 'available'
    const officials = await Official.find().sort({ role: 1, name: 1 });

    res.status(200).json({
      success: true,
      total: officials.length,
      officials,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch officials',
      error: err.message,
    });
  }
};


// ✅ Hire officials for a tournament
exports.hireOfficialsForTournament = async (req, res) => {
  try {
    const { tournamentId } = req.params;
    const { officialIds } = req.body; // array of official _ids

    if (!officialIds || officialIds.length === 0) {
      return res.status(400).json({ success: false, message: 'No officials provided' });
    }

    const officials = await Official.find({ _id: { $in: officialIds }, available: true });
    if (officials.length === 0)
      return res.status(404).json({ success: false, message: 'No available officials found' });

    // Calculate total cost
    const totalCost = officials.reduce((sum, o) => sum + o.costPerMatch, 0);

    // Update tournament
    const tournament = await Tournament.findByIdAndUpdate(
      tournamentId,
      {
        $set: {
          totalOfficialCost: totalCost,
        },
        $push: {
          officials: officials.map((o) => ({
            official: o._id,
            costPerMatch: o.costPerMatch,
          })),
        },
      },
      { new: true }
    ).populate('officials.official');

    // Mark hired officials as unavailable
    await Official.updateMany(
      { _id: { $in: officialIds } },
      { $set: { available: false } }
    );

    res.status(200).json({
      success: true,
      message: 'Officials hired successfully',
      totalOfficialCost: totalCost,
      tournament,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to hire officials',
      error: err.message,
    });
  }
};

// Step 1 - Register Tournament
// exports.createTournament = async (req, res) => {
//   try {
//     const banner = req.files?.banner ? `/uploads/tournaments/${req.files.banner[0].filename}` : null;
//     const logo = req.files?.logo ? `/uploads/tournaments/${req.files.logo[0].filename}` : null;

//     const tournament = await Tournament.create({
//       ...req.body,
//       banner,
//       logo,
//       createdBy: req.user._id,
//     });

//     res.status(201).json({ tournament });
//   } catch (err) {
//     res.status(400).json({ error: err.message });
//   }
// };

// exports.getAllTournamentsPublic = async (req, res) => {
//   try {
//     const tournaments = await Tournament.find({})
//       .sort({ createdAt: -1 })
//       .select(
//         'name city ground startDate endDate banner logo entryFees winners category ballType pitchType matchType'
//       );

//     res.status(200).json({
//       success: true,
//       total: tournaments.length,
//       tournaments,
//     });
//   } catch (err) {
//     res.status(500).json({
//       success: false,
//       message: 'Failed to fetch tournaments',
//       error: err.message,
//     });
//   }
// };
exports.getAllTournamentsPublic = async (req, res) => {
  try {
    const tournaments = await Tournament.find({})
      .sort({ createdAt: -1 })
      .populate({
        path: 'officials.official',
        select: 'name role costPerMatch experience',
      })
      .select(
        'name city ground startDate endDate banner logo entryFees winners category ballType pitchType matchType totalOfficialCost officials'
      );

    res.status(200).json({
      success: true,
      total: tournaments.length,
      tournaments,
    });
  } catch (err) {
    res.status(500).json({
      success: false,
      message: 'Failed to fetch tournaments',
      error: err.message,
    });
  }
};


exports.createTournament = async (req, res) => {
  try {
    const banner = req.files?.banner ? `/uploads/tournaments/${req.files.banner[0].filename}` : null;
    const logo = req.files?.logo ? `/uploads/tournaments/${req.files.logo[0].filename}` : null;

    const { name, city, ground, entryFees, winners } = req.body;

    // Parse winners JSON if sent as string (common when using Postman)
    let parsedWinners = [];
    if (typeof winners === 'string') {
      parsedWinners = JSON.parse(winners);
    } else if (Array.isArray(winners)) {
      parsedWinners = winners;
    }

    const tournament = await Tournament.create({
      ...req.body,
      banner,
      logo,
      entryFees,
      winners: parsedWinners,
      createdBy: req.user._id,
    });

    res.status(201).json({ success: true, tournament });
  } catch (err) {
    res.status(400).json({ success: false, error: err.message });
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
