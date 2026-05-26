// server/controllers/authController.js
const bcrypt          = require('bcryptjs');
const jwt             = require('jsonwebtoken');
const { PrismaClient } = require('@prisma/client');
const { logAudit }    = require('../middleware/auditLogger');

const prisma = new PrismaClient();

async function login(req, res) {
  const { email, password } = req.body;
  if (!email || !password) {
    return res.status(400).json({ error: 'Email and password are required' });
  }

  const user = await prisma.user.findUnique({ where: { email } });
  if (!user || !user.isActive) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const valid = await bcrypt.compare(password, user.passwordHash);
  if (!valid) {
    return res.status(401).json({ error: 'Invalid credentials' });
  }

  const token = jwt.sign(
    { id: user.id, email: user.email, role: user.role },
    process.env.JWT_SECRET,
    { expiresIn: process.env.JWT_EXPIRES_IN || '7d' }
  );

  await logAudit({
    userId: user.id,
    action: 'USER_LOGIN',
    details: {
      email: user.email,
      role: user.role,
      userAgent: req.get('user-agent') || null,
    },
    req,
  });

  res.json({
    token,
    user: { id: user.id, name: user.name, email: user.email, role: user.role, department: user.department },
  });
}

async function me(req, res) {
  const user = await prisma.user.findUnique({
    where: { id: req.user.id },
    select: { id: true, name: true, email: true, role: true, department: true },
  });
  res.json(user);
}

module.exports = { login, me };
