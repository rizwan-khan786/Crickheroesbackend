// src/models/tournament.model.js
const mongoose = require('mongoose');

const TournamentSchema = new mongoose.Schema(
  {
    banner: String,
    logo: String,
    name: { type: String, required: true },
    city: String,
    ground: String,
    organiserName: String,
    organiserNumber: String,
    organiserEmail: String,
    startDate: Date,
    endDate: Date,
    category: String, // Eg: U-16, Open, Corporate etc.
    ballType: { type: String, enum: ['Tennis', 'Leather', 'Tape', 'Others'] },
    pitchType: { type: String, enum: ['Turf', 'Cement', 'Matting', 'Grass', 'Others'] },
    matchType: { type: String, enum: ['T20', 'ODI', 'Test', 'Custom'] },

    enableLastBatterRule: { type: Boolean, default: false },
    needMoreTeams: { type: Boolean, default: false },
    needOfficials: { type: Boolean, default: false },

    // Next Step: Team details
    location: String,
    entryFees: Number,
    totalTeams: Number,
    requiredTeams: Number,


     // 🏆 Winner & Runner-Up
    winners: [
      {
        title: { type: String, enum: ['Winner', 'Runner-Up'], required: true },
        prizeType: { type: String, enum: ['Cash', 'Trophy', 'Both'], required: true },
        prizeAmount: { type: Number },
        description: String, // optional note like "Gold Cup" or "₹50,000"
      },
    ],
    
    winningPrize: { type: String, enum: ['Cash', 'Trophies', 'Both'] },
    matchOn: String,
    matchTiming: String,
    format: String,
    additionalDetails: String,
    informPreviousPlayers: { type: Boolean, default: false },
    needOfficialAgain: { type: Boolean, default: false },

    // Step 3: Officials
    // officials: [
    //   {
    //     type: { type: String, enum: ['Umpire', 'Scorer', 'LiveStreamer', 'Commentator'] },
    //     days: Number,
    //     matchesPerDay: Number,
    //     budgetRange: String,
    //     contactMethod: String, // phone/email/whatsapp
    //   },
    // ],
    officials: [
  {
    official: { type: mongoose.Schema.Types.ObjectId, ref: 'Official' },
    costPerMatch: Number
  }
],
totalOfficialCost: { type: Number, default: 0 },


    // Add to tournament.model.js
pointsTable: [
  {
    team: { type: mongoose.Schema.Types.ObjectId, ref: 'Team' },
    played: { type: Number, default: 0 },
    won: { type: Number, default: 0 },
    lost: { type: Number, default: 0 },
    points: { type: Number, default: 0 },
    netRunRate: { type: Number, default: 0 },
  },
],

    createdBy: { type: mongoose.Schema.Types.ObjectId, ref: 'User' },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Tournament', TournamentSchema);
