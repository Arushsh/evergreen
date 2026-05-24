const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const dotenv = require('dotenv');

dotenv.config();

const app = express();
app.use(cors());
app.use(express.json());

const PORT = process.env.PORT || 5000;
const MONGO_URI = process.env.MONGO_URI || 'mongodb://localhost:27017/evergreen_ems';

mongoose.connect(MONGO_URI)
  .then(() => console.log('MongoDB connected'))
  .catch(err => console.log('MongoDB connection error:', err));

app.get('/', (req, res) => {
  res.send('Evergreen EMS API is running');
});

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/employees', require('./routes/employee'));
app.use('/api/tasks', require('./routes/task'));
app.use('/api/attendance', require('./routes/attendance'));
app.use('/api/todos', require('./routes/todo'));
app.use('/api/amc', require('./routes/amc'));

app.listen(PORT, () => {
  console.log(`Server is running on port ${PORT}`);
});
