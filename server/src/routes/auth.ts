import express from 'express';
import db from '../utils/db';
import crypto from 'crypto';

const router = express.Router();

function hashPassword(password: string, salt = '') {
  const s = salt || crypto.randomBytes(8).toString('hex');
  const hash = crypto.createHmac('sha256', s).update(password).digest('hex');
  return `${s}$${hash}`;
}

function verifyPassword(password: string, stored: string) {
  const [s, hash] = stored.split('$');
  const candidate = crypto.createHmac('sha256', s).update(password).digest('hex');
  return candidate === hash;
}

// Signup
router.post('/signup', async (req, res) => {
  const { name, email, password, targetRole, organizationName } = req.body;
  if (!name || !email || !password) return res.status(400).json({ success: false, error: 'Missing fields' });

  try {
    const existing = await db.query('SELECT id FROM users WHERE email = $1', [email]);
    if (existing.rows.length > 0) return res.status(409).json({ success: false, error: 'Email already exists' });

    const tenantId = Math.random().toString(36).substr(2, 9);
    const tenantName = organizationName || `${name}'s Workspace`;
    
    await db.query('INSERT INTO tenants (id, name) VALUES ($1, $2)', [tenantId, tenantName]);

    const id = Math.random().toString(36).substr(2, 9);
    const password_hash = hashPassword(password);
    const now = new Date().toISOString();

    await db.query(
      'INSERT INTO users (id, tenant_id, name, email, password_hash, target_role, created_at) VALUES ($1, $2, $3, $4, $5, $6, $7)',
      [id, tenantId, name, email, password_hash, targetRole || null, now]
    );

    // Using a simplistic token approach for backward compatibility. 
    // Format: token_tenantId_userId
    const token = `token_${tenantId}_${id}`;
    return res.json({ success: true, user: { id, tenantId, name, email, targetRole, createdAt: now }, token });
  } catch (e) {
    console.error('Signup error', e);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

// Login
router.post('/login', async (req, res) => {
  const { email, password } = req.body;
  if (!email || !password) return res.status(400).json({ success: false, error: 'Missing fields' });

  try {
    const result = await db.query('SELECT id, tenant_id, name, email, password_hash, target_role, created_at FROM users WHERE email = $1', [email]);
    const row = result.rows[0];
    if (!row) return res.status(401).json({ success: false, error: 'Invalid credentials' });
    if (!verifyPassword(password, row.password_hash)) return res.status(401).json({ success: false, error: 'Invalid credentials' });

    const token = `token_${row.tenant_id}_${row.id}`;
    return res.json({ success: true, user: { id: row.id, tenantId: row.tenant_id, name: row.name, email: row.email, targetRole: row.target_role, createdAt: row.created_at }, token });
  } catch (e) {
    console.error('Login error', e);
    return res.status(500).json({ success: false, error: 'Server error' });
  }
});

export default router;
