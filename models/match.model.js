// src/models/match.model.js
const mongoose = require('mongoose');

const MatchSchema = new mongoose.Schema(
  {
    tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament', required: true },
    teamA: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    teamB: { type: mongoose.Schema.Types.ObjectId, ref: 'Team', required: true },
    scoreA: { type: Number, default: 0 },
    scoreB: { type: Number, default: 0 },
    winner: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    date: Date,
    isPlayed: { type: Boolean, default: false },
    round: { type: Number, default: 1 }, // 1=quarterfinal, 2=semifinal, 3=final etc
  nextMatch: { type: mongoose.Schema.Types.ObjectId, ref: 'Match' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Match', MatchSchema);
