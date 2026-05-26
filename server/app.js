// server/app.js
require('dotenv').config();
const path       = require('path');
const express    = require('express');
const cors       = require('cors');
const http       = require('http');
const { Server } = require('socket.io');

const isProd = process.env.NODE_ENV === 'production';
const clientUrl =
  process.env.CLIENT_URL ||
  process.env.RENDER_EXTERNAL_URL ||
  'http://localhost:5173';

const authRoutes        = require('./routes/auth');
const assetRoutes       = require('./routes/assets');
const maintenanceRoutes = require('./routes/maintenance');
const auditRoutes       = require('./routes/audit');
const analyticsRoutes   = require('./routes/analytics');

const app    = express();
const server = http.createServer(app);
const io     = new Server(server, {
  cors: { origin: clientUrl, methods: ['GET', 'POST'] },
});

// ── Middleware ─────────────────────────────────────────────
app.use(cors({ origin: clientUrl }));
app.use(express.json());

// Attach socket.io to every request so controllers can emit events
app.use((req, _res, next) => { req.io = io; next(); });

// ── Routes ─────────────────────────────────────────────────
app.use('/api/auth',        authRoutes);
app.use('/api/assets',      assetRoutes);
app.use('/api/maintenance', maintenanceRoutes);
app.use('/api/audit',       auditRoutes);
app.use('/api/analytics',   analyticsRoutes);

app.get('/api/health', (_req, res) => res.json({ status: 'ok', ts: new Date() }));

// ── Production: serve React build (same origin → /api works as in dev) ──
if (isProd) {
  const clientDist = path.join(__dirname, '../client/dist');
  app.use(express.static(clientDist));
  app.get('*', (req, res, next) => {
    if (req.path.startsWith('/api')) return next();
    res.sendFile(path.join(clientDist, 'index.html'));
  });
}

// ── Socket.io ──────────────────────────────────────────────
io.on('connection', (socket) => {
  console.log(`🔌 Client connected: ${socket.id}`);
  socket.on('disconnect', () => console.log(`🔌 Client disconnected: ${socket.id}`));
});

// ── Start ──────────────────────────────────────────────────
const PORT = process.env.PORT || 4000;
server.listen(PORT, () => {
  console.log(`🚀 Server running on port ${PORT}`);
  if (isProd) console.log(`   App URL: ${clientUrl}`);
});
