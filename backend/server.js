const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');
const path = require('path');
require('dotenv').config();

const app = express();

// --- START CORS CONFIGURATION FIX ---
// The default cors() is too restrictive. This configuration
// explicitly allows your Angular frontend (http://localhost:4200) 
// to send API requests to this backend.
const corsOptions = {
    // Reflect the request origin (allow any) for forwarded/public URLs and local dev
    origin: true,
    // Authorization header is used; cookies are not required
    credentials: false,
    methods: ['GET', 'POST', 'PUT', 'DELETE', 'OPTIONS'],
    allowedHeaders: ['Content-Type', 'Authorization'],
};

// Apply the configured CORS middleware
app.use(cors(corsOptions));
// --- END CORS CONFIGURATION FIX ---

// Middleware (The order is important: CORS must come before express.json())
app.use(express.json());
app.use('/uploads', express.static(path.join(__dirname, 'uploads')));

// MongoDB Connection
// Removed deprecated options useNewUrlParser and useUnifiedTopology
mongoose.connect('mongodb://localhost:27017/college_complaints')
.then(() => console.log('MongoDB Connected Successfully'))
.catch(err => console.log('MongoDB Connection Error:', err));

// Routes
app.use('/api/auth', require('./routes/auth'));
app.use('/api/complaints', require('./routes/complaints'));
app.use('/api/users', require('./routes/users'));
app.use('/api/admin', require('./routes/admin'));

// Chatbot Route
app.use('/api/chatbot', require('./routes/chatbot'));

// Serve Angular frontend build for same-origin requests when port-forwarded
const frontendDistPath = path.join(__dirname, '..', 'frontend', 'dist', 'student-complaint-portal', 'browser');
app.use(express.static(frontendDistPath));

// SPA fallback: route all non-API requests to Angular index.html
app.get('*', (req, res, next) => {
  if (req.path.startsWith('/api')) return next();
  res.sendFile(path.join(frontendDistPath, 'index.html'));
});

// Port is set to 3000
const PORT = process.env.PORT || 3000; 
app.listen(PORT, () => {
  console.log(`Server running on port ${PORT}`);
});