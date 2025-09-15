require('dotenv').config();
const express = require('express');
const connectDB = require('./config/db');

const authRoutes = require('./routes/auth.routes');
const userRoutes = require('./routes/user.routes');

const tournamentModel = require('./routes/tournament.routes');
const teamRoutes = require('./routes/team.routes');
const matchRoutes = require('./routes/match.routes');

const app = express();
app.use(express.json());

// Routes
app.use('/auth', authRoutes);
app.use('/user', userRoutes);

app.use('/api/tournaments',tournamentModel);
app.use('/api/teams', teamRoutes);
app.use('/api/matches', matchRoutes);


// Static serve uploads (so uploaded images can be accessed)
app.use('/uploads', express.static('uploads'));

// Start server
const PORT = process.env.PORT || 3000;
connectDB().then(() => {
  app.listen(PORT, () => console.log(`Server running on port ${PORT}`));
});
