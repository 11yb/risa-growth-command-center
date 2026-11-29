const { callGemini } = require('../lib/gemini');
module.exports = async function handler(req, res) {
  if (req.method !== 'POST') return res.status(405).json({ error: 'Method not allowed' });
  try {
    const { question, snapshot } = req.body || {};
    if (!question || typeof question !== 'string' || question.length > 3000) return res.status(400).json({ error: 'A question under 3,000 characters is required.' });
    if (!snapshot || typeof snapshot !== 'object') return res.status(400).json({ error: 'Workspace snapshot is required.' });
    const result = await callGemini(question, snapshot);
    if (!result) return res.status(503).json({ error: 'GEMINI_API_KEY is not configured. Use the local data-grounded copilot.' });
    return res.status(200).json(result);
  } catch (error) {
    console.error('Copilot error:', error.message);
    return res.status(502).json({ error: 'Copilot provider error. The client can use local analytics mode.' });
  }
};
