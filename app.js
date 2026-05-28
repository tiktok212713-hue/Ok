// StudyAI - Powered by Groq (Free & Fast)
const GROQ_API_KEY = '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';
const GROQ_URL = 'https://api.groq.com/openai/v1/chat/completions';
const MODEL = 'llama-3.3-70b-versatile';

async function callGemini(prompt, systemInstruction = '') {
  // Uses Groq under the hood — same function name so all pages work unchanged
  const messages = [];
  if (systemInstruction) {
    messages.push({ role: 'system', content: systemInstruction });
  }
  messages.push({ role: 'user', content: prompt });

  const res = await fetch(GROQ_URL, {
    method: 'POST',
    headers: {
      'Content-Type': 'application/json',
      'Authorization': `Bearer ${GROQ_API_KEY}`
    },
    body: JSON.stringify({
      model: MODEL,
      messages,
      temperature: 0.7,
      max_tokens: 2048
    })
  });

  const data = await res.json();

  if (data.error) {
    throw new Error(data.error.message || 'Groq API error');
  }

  return data.choices[0].message.content;
}

async function callGeminiJSON(prompt) {
  const text = await callGemini(
    prompt + '\n\nIMPORTANT: Respond ONLY with valid JSON. No markdown, no backticks, no explanation, no extra text before or after the JSON.'
  );
  return JSON.parse(text.replace(/```json|```/g, '').trim());
}

// ── Storage helpers ──────────────────────────────────────────────
function saveStudySets(sets) {
  localStorage.setItem('studyai_sets', JSON.stringify(sets));
}
function loadStudySets() {
  try { return JSON.parse(localStorage.getItem('studyai_sets')) || []; }
  catch { return []; }
}
function saveSet(set) {
  const sets = loadStudySets();
  const idx = sets.findIndex(s => s.id === set.id);
  if (idx >= 0) sets[idx] = set; else sets.unshift(set);
  saveStudySets(sets);
}
function getSet(id) {
  return loadStudySets().find(s => s.id === id) || null;
}
function deleteSet(id) {
  saveStudySets(loadStudySets().filter(s => s.id !== id));
}
function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2);
}

// ── Toast notification ───────────────────────────────────────────
function showToast(msg, type = 'success') {
  document.querySelectorAll('.toast').forEach(t => t.remove());
  const t = document.createElement('div');
  t.className = `toast ${type}`;
  t.innerHTML = `<span>${type === 'success' ? '✅' : '❌'}</span> ${msg}`;
  t.style.cssText = `
    position:fixed;bottom:80px;left:50%;transform:translateX(-50%);
    background:var(--bg3);border:1px solid ${type==='error'?'var(--red)':'var(--green)'};
    border-radius:14px;padding:14px 20px;font-size:13px;z-index:9999;
    display:flex;align-items:center;gap:10px;
    max-width:340px;width:90%;box-shadow:0 8px 32px rgba(0,0,0,0.4);
    animation:slideUp 0.3s ease;`;
  document.body.appendChild(t);
  setTimeout(() => t.remove(), type === 'error' ? 6000 : 3000);
}

function handleApiError(err) {
  const msg = err.message || '';
  if (msg.includes('rate') || msg.includes('limit') || msg.includes('quota')) {
    showToast('Rate limit hit — wait 1 minute and try again ⏱️', 'error');
  } else {
    showToast('Error: ' + msg, 'error');
  }
}
