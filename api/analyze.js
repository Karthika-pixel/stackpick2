export default async function handler(req, res) {
  if (req.method !== 'POST') {
    return res.status(405).json({ error: 'Method not allowed' });
  }

  const { idea } = req.body;
  if (!idea) {
    return res.status(400).json({ error: 'No idea provided' });
  }

  const prompt = `Analyze this product idea for vibe coding platforms. Respond ONLY with valid JSON — no markdown, no backticks, no explanation.

Product idea: "${idea}"

JSON:
{
  "category": "one of: SaaS / Web App, Landing Page, Mobile App, API / Backend, Tool / Calculator, E-commerce, AI-Powered App, Social Platform, Dashboard, Chrome Extension",
  "summary": "one clear sentence about the product",
  "complexity": "Low, Medium, or High",
  "neededFeatures": ["from: auth, database, payments, ai, realtime, media, charts, seo, design, mobile, push, browser, logic, ui"],
  "matchScores": {"Lovable":0-100,"Bolt.new":0-100,"Replit":0-100,"Claude Artifacts":0-100,"Cursor":0-100,"v0 by Vercel":0-100},
  "platformNotes": {"Lovable":"1 sentence specific to this idea. Be concrete.","Bolt.new":"...","Replit":"...","Claude Artifacts":"...","Cursor":"...","v0 by Vercel":"..."},
  "platformInsights": {"Lovable":"5-word tagline for this idea","Bolt.new":"...","Replit":"...","Claude Artifacts":"...","Cursor":"...","v0 by Vercel":"..."},
  "toolPicks": {"auth":"recommended tool name","database":"recommended tool name","payments":"recommended tool name","ai":"recommended tool name","design":"recommended tool name","hosting":"recommended tool name","realtime":"recommended tool name","media":"recommended tool name","charts":"recommended tool name","seo":"recommended tool name","mobile":"recommended tool name","push":"recommended tool name","browser":"recommended tool name","logic":"recommended tool name","ui":"recommended tool name"},
  "tip": "1 actionable tip specific to this idea"
}`;

  try {
    const response = await fetch('https://api.groq.com/openai/v1/chat/completions', {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json',
        'Authorization': `Bearer ${process.env.GROQ_API_KEY}`,
      },
      body: JSON.stringify({
        model: 'llama-3.3-70b-versatile',
        messages: [{ role: 'user', content: prompt }],
        temperature: 0.3,
        max_tokens: 1500,
        response_format: { type: 'json_object' },
      }),
    });

    const data = await response.json();

    if (!response.ok) {
      console.error('Groq error:', data);
      return res.status(500).json({ error: 'AI request failed' });
    }

    const text = data.choices[0].message.content;
    const parsed = JSON.parse(text.replace(/```json|```/g, '').trim());

    return res.status(200).json(parsed);
  } catch (error) {
    console.error('Error:', error);
    return res.status(500).json({ error: 'Something went wrong' });
  }
}
