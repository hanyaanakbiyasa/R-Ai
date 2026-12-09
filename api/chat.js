import { promises as fs } from 'node:fs';
import path from 'node:path';
import { getAuthUser } from './_lib/auth.js';

export default async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });

  const user = getAuthUser(req);
  if (!user) return res.status(401).json({ error: 'Unauthorized' });

  const { message = '', history = [], mode = 'normal', attachments = [] } = req.body || {};
  if (!message && attachments.length === 0) return res.status(400).json({ error: 'Pesan kosong' });

  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'OPENROUTER_API_KEY belum diset' });

  let rules = 'Kamu adalah R Ai, asisten yang ramah dan membantu. Jawab dalam Bahasa Indonesia.';
  try { rules = await fs.readFile(path.join(process.cwd(), 'rules.txt'), 'utf8'); } catch {}

  let extra = '';
  if (mode === 'think') {
    extra += '\n\nSebelum menjawab, berpikirlah langkah demi langkah di dalam tag <thinking>...</thinking>, lalu beri jawaban final setelah tag tersebut.';
  }
  if (mode === 'video') {
    extra += `\n\nKetika user meminta video, kembalikan HANYA satu blok kode dengan bahasa "video_script" berisi JSON valid:
\`\`\`video_script
{"title":"Judul","scenes":[{"duration":3,"text":"Teks adegan 1","bg":"#1a1a1a","fg":"#ffffff"},{"duration":3,"text":"Teks adegan 2","bg":"#ff6b35","fg":"#ffffff"}]}
\`\`\`
Jangan ada teks lain di luar blok itu.`;
  }
  if (mode === 'search') {
    extra += '\n\nUser mengaktifkan mode pencarian web. Jika ada konteks hasil pencarian, gunakan sebagai referensi dan sebutkan sumbernya.';
  }

  const messages = [{ role: 'system', content: (rules + extra).trim() }];

  for (const h of history) {
    if (h.role === 'user' || h.role === 'assistant') {
      messages.push({ role: h.role, content: String(h.content || '') });
    }
  }

  // Build user content with attachments (multimodal)
  let userContent;
  if (attachments.length > 0) {
    const parts = [];
    if (message) parts.push({ type: 'text', text: message });
    for (const att of attachments) {
      if (att.dataUrl && att.type === 'image') {
        parts.push({ type: 'image_url', image_url: { url: att.dataUrl } });
      }
    }
    userContent = parts.length === 1 && parts[0].type === 'text' ? parts[0].text : parts;
  } else {
    userContent = message;
  }

  messages.push({ role: 'user', content: userContent });

  // Web search preprocessing
  if (mode === 'search') {
    try {
      const origin = req.headers.origin || `https://${req.headers.host}`;
      const sRes = await fetch(`${origin}/api/search?q=${encodeURIComponent(message)}`, {
        headers: { Authorization: `Bearer ${process.env.INTERNAL_KEY || ''}` }
      });
      if (sRes.ok) {
        const sData = await sRes.json();
        if (sData.results?.length) {
          const ctx = sData.results.map((r, i) => `[${i+1}] ${r.title}\n${r.snippet}\n${r.url}`).join('\n\n');
          messages.push({ role: 'system', content: `Hasil pencarian web untuk "${message}":\n\n${ctx}` });
        }
      }
    } catch (e) {
      console.warn('Search failed:', e.message);
    }
  }

  // Determine model
  let model = 'openai/gpt-4o-mini';
  if (attachments.length > 0) model = 'openai/gpt-4o-mini'; // supports vision
  if (mode === 'think') model = 'anthropic/claude-3.5-sonnet';

  try {
    const response = await fetch('https://openrouter.ai/api/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${apiKey}`,
        'HTTP-Referer': req.headers.origin || 'https://r-ai.vercel.app',
        'X-Title': 'R Ai',
      },
      body: JSON.stringify({ model, messages, temperature: 0.7, max_tokens: 4000 }),
    });

    if (!response.ok) {
      const err = await response.text();
      console.error('OpenRouter error:', err);
      return res.status(500).json({ error: 'Gagal memanggil AI' });
    }

    const data = await response.json();
    const reply = data.choices?.[0]?.message?.content || 'Maaf, tidak ada balasan.';
    res.status(200).json({ reply });
  } catch (e) {
    console.error('Chat error:', e);
    res.status(500).json({ error: e.message });
  }
}
