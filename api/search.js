export default async function handler(req, res) {
  if (req.method !== 'GET') return res.status(405).json({ error: 'Method not allowed' });

  const query = req.query.q;
  if (!query) return res.status(400).json({ error: 'Query kosong' });

  const apiKey = process.env.TAVILY_API_KEY;
  if (!apiKey) return res.status(500).json({ error: 'TAVILY_API_KEY belum diset', results: [] });

  try {
    const response = await fetch('https://api.tavily.com/search', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({
        api_key: apiKey,
        query,
        search_depth: 'basic',
        max_results: 5,
        include_answer: false,
      }),
    });

    if (!response.ok) return res.status(200).json({ results: [] });

    const data = await response.json();
    res.status(200).json({
      results: (data.results || []).map(r => ({
        title: r.title,
        url: r.url,
        snippet: (r.content || '').slice(0, 300),
      })),
    });
  } catch (e) {
    res.status(200).json({ results: [], error: e.message });
  }
}
