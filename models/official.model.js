const mongoose = require('mongoose');

const OfficialSchema = new mongoose.Schema(
  {
    name: { type: String, required: true },
    role: { type: String, enum: ['Umpire', 'Scorer', 'Commentator', 'Referee'], required: true },
    experience: { type: Number, default: 0 }, // in years
    costPerMatch: { type: Number, required: true },
    available: { type: Boolean, default: true },
  },
  { timestamps: true }
);

module.exports = mongoose.model('Official', OfficialSchema);
