// src/models/team.model.js
const mongoose = require('mongoose');

const PlayerSchema = new mongoose.Schema({
  name: { type: String, required: true },
  mobileNo: { type: String, required: true },
});

const TeamSchema = new mongoose.Schema(
  {
    logo: String,
    teamName: { type: String, required: true },
    city: String,
    mobileNo: String, // contact number of captain
    captain: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
    tournament: { type: mongoose.Schema.Types.ObjectId, ref: 'Tournament' },
    players: [PlayerSchema], // Players added by captain
    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Team', TeamSchema);
