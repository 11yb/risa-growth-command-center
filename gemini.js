async function callGemini(question, snapshot) {
  const apiKey = process.env.GEMINI_API_KEY;
  if (!apiKey) return null;
  const model = process.env.GEMINI_MODEL || 'gemini-3.8-flash';
  const systemPrompt = `You are the embedded Growth Analyst for CampusFest Delhi NCR. You must answer ONLY from the supplied current workspace snapshot. Do not invent missing information. Distinguish historical dataset facts, assumptions, and projections. Attribution is observational, not causal. The snapshot contains aggregated/anonymized synthetic 2025 attendee data and current scenario state. Campaign spend/registration/attendee counts are attributed by campaign ID; 125 historical attendees and 40 registration records are unattributed. Platform reach is a summed platform metric, not globally unique people. The projected attendance model is a directional scenario, not an observed result. If asked to create a task, propose it but do not execute it. Respond in valid JSON only with keys: answer (string), task (object or null). A task object must have title, description, owner, due, priority. If data cannot answer, say so explicitly in answer and set task null.\n\nCURRENT WORKSPACE SNAPSHOT:\n${JSON.stringify(snapshot)}\n\nUSER QUESTION:\n${question}`;
  const response = await fetch(`https://generativelanguage.googleapis.com/v1beta/models/${encodeURIComponent(model)}:generateContent`, {
    method: 'POST',
    headers: { 'Content-Type': 'application/json', 'x-goog-api-key': apiKey },
    body: JSON.stringify({
      contents: [{ role: 'user', parts: [{ text: systemPrompt }] }],
      generationConfig: { responseMimeType: 'application/json' }
    })
  });
  if (!response.ok) {
    const text = await response.text();
    throw new Error(`Gemini API ${response.status}: ${text.slice(0, 500)}`);
  }
  const data = await response.json();
  const raw = data?.candidates?.[0]?.content?.parts?.map(p => p.text || '').join('');
  if (!raw) throw new Error('Gemini returned an empty response.');
  const parsed = JSON.parse(raw);
  if (typeof parsed.answer !== 'string') throw new Error('Gemini response did not contain an answer.');
  return { answer: parsed.answer, task: parsed.task || null, model };
}
module.exports = { callGemini };
