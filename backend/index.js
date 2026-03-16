require('dotenv').config();
const express = require('express');
const cors = require('cors');
const OktaJwtVerifier = require('@okta/jwt-verifier');

const app = express();
const PORT = process.env.PORT || 3000;

// ─── Okta JWT Verifier ───────────────────────────────────────────────────────
const oktaJwtVerifier = new OktaJwtVerifier({
  issuer: process.env.OKTA_ISSUER,
  clientId: process.env.OKTA_CLIENT_ID,
});

// ─── CORS ────────────────────────────────────────────────────────────────────
const allowedOrigins = (process.env.ALLOWED_ORIGINS || '').split(',');
app.use(cors({
  origin: (origin, callback) => {
    if (!origin || allowedOrigins.includes(origin)) {
      callback(null, true);
    } else {
      callback(new Error(`CORS blocked: ${origin}`));
    }
  },
  methods: ['GET', 'POST', 'OPTIONS'],
  allowedHeaders: ['Authorization', 'Content-Type'],
}));

app.use(express.json());

// ─── Auth Middleware ─────────────────────────────────────────────────────────
async function authenticationRequired(req, res, next) {
  const authHeader = req.headers.authorization || '';
  const match = authHeader.match(/Bearer (.+)/);

  if (!match) {
    return res.status(401).json({ error: 'Unauthorized: No Bearer token provided' });
  }

  try {
    const jwt = await oktaJwtVerifier.verifyAccessToken(match[1], 'api://default');
    req.jwt = jwt;
    next();
  } catch (err) {
    console.error('Token verification failed:', err.message);
    return res.status(401).json({ error: 'Unauthorized: Invalid token', details: err.message });
  }
}

// ─── Routes ──────────────────────────────────────────────────────────────────

// Health check
app.get('/health', (req, res) => {
  res.json({ status: 'ok', timestamp: new Date().toISOString() });
});

// Protected: Get user profile from JWT claims
app.get('/api/profile', authenticationRequired, (req, res) => {
  const claims = req.jwt.claims;
  res.json({
    sub: claims.sub,
    email: claims.email || null,
    name: claims.name || null,
    username: claims.preferred_username || null,
    groups: claims.groups || [],
    issuedAt: new Date(claims.iat * 1000).toISOString(),
    expiresAt: new Date(claims.exp * 1000).toISOString(),
  });
});

// Protected: Get all JWT claims (debug)
app.get('/api/claims', authenticationRequired, (req, res) => {
  res.json(req.jwt.claims);
});

// ─── Start Server ─────────────────────────────────────────────────────────────
app.listen(PORT, () => {
  console.log(`✅ Backend running at http://localhost:${PORT}`);
  console.log(`   Okta Issuer : ${process.env.OKTA_ISSUER}`);
  console.log(`   CORS Origins: ${allowedOrigins.join(', ')}`);
});
