// src/models/match.model.js
const mongoose = require('mongoose');

const BallSchema = new mongoose.Schema({
  over: Number,
  ball: Number,
  batsman: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
  bowler: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
  runs: Number,
  wicket: { type: Boolean, default: false },
  wicketType: String, // bowled, caught, run-out, etc.
  extras: {
    type: {
      type: String, // wide, no-ball, bye, leg-bye
    },
    runs: Number,
  },
});

const InningsSchema = new mongoose.Schema({
  battingTeam: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
  bowlingTeam: { type: mongoose.Schema.Types.ObjectId, ref: "Team" },
  totalRuns: { type: Number, default: 0 },
  wickets: { type: Number, default: 0 },
  overs: { type: Number, default: 0 },
  balls: [BallSchema],
  batsmenStats: [
    {
      player: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
      runs: { type: Number, default: 0 },
      ballsFaced: { type: Number, default: 0 },
      fours: { type: Number, default: 0 },
      sixes: { type: Number, default: 0 },
      isOut: { type: Boolean, default: false },
      dismissalType: String,
    },
  ],
  bowlersStats: [
    {
      player: { type: mongoose.Schema.Types.ObjectId, ref: "Player" },
      overs: { type: Number, default: 0 },
      ballsBowled: { type: Number, default: 0 },
      runsConceded: { type: Number, default: 0 },
      wickets: { type: Number, default: 0 },
    },
  ],
});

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
  innings: [InningsSchema],
  },
  { timestamps: true }
);

module.exports = mongoose.model('Match', MatchSchema);
