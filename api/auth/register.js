import { kv } from '../_lib/kv.js';
import { hashPassword, signToken } from '../_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const { username, password } = req.body || {};

  if (!username || !password) return res.status(400).json({ error: 'Username dan password wajib diisi' });
  if (!/^[a-zA-Z0-9_]{3,20}$/.test(username)) return res.status(400).json({ error: 'Username 3-20 karakter (huruf, angka, underscore)' });
  if (password.length < 6) return res.status(400).json({ error: 'Password minimal 6 karakter' });

  const key = `user:${username.toLowerCase()}`;
  const existing = await kv.get(key);
  if (existing) return res.status(409).json({ error: 'Username sudah dipakai' });

  const user = { username, passwordHash: hashPassword(password), createdAt: Date.now() };
  await kv.set(key, user);

  const token = signToken({ username });
  res.status(200).json({ token, user: { username } });
}
