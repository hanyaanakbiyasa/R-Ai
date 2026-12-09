import { kv } from '../_lib/kv.js';
import { verifyPassword, signToken } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { username, password } = req.body || {};
  if (!username || !password) return res.status(400).json({ error: 'Username dan password wajib diisi' });

  const user = await kv.get(`user:${username.toLowerCase()}`);
  if (!user || !verifyPassword(password, user.passwordHash)) {
    return res.status(401).json({ error: 'Username atau password salah' });
  }

  const token = signToken({ username: user.username });
  res.status(200).json({ token, user: { username: user.username } });
}
