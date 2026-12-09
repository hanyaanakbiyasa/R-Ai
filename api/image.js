import { getAuthUser } from './_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const { prompt } = req.body || {};
  if (!prompt) return res.status(400).json({ error: 'Prompt kosong' });

  // Free image generation via Pollinations
  const url = `https://image.pollinations.ai/prompt/${encodeURIComponent(prompt)}?width=1024&height=1024&nologo=true&enhance=true`;
  res.status(200).json({ url, prompt });
}
