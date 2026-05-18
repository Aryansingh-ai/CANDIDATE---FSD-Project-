const axios = require('axios');

const OPENROUTER_API = 'https://openrouter.ai/api/v1/chat/completions';
// Use a real, available model on OpenRouter
const OPENROUTER_MODEL = 'openai/gpt-4o-mini';

async function aiRankAndExplain(job, candidates) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not set');

  const candidatesText = candidates
    .map((c, i) => `${i + 1}. ${c.name} - ${Array.isArray(c.skills) ? c.skills.join(', ') : ''} - ${c.experience || 0} years`)
    .join('\n');

  const prompt = `Job requires: ${(job.requiredSkills || []).join(', ')} (${job.minExperience || 0}+ years experience)\nCandidates:\n${candidatesText}\n\nRank candidates and explain why.`;

  const body = {
    model: OPENROUTER_MODEL,
    messages: [
      { role: 'user', content: prompt }
    ],
    temperature: 0.2,
    max_tokens: 800
  };

  const res = await axios.post(OPENROUTER_API, body, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    }
  });

  // Expect response.data.choices[0].message.content
  const content = res.data?.choices?.[0]?.message?.content || '';
  return content;
}

async function aiGenerateInterviewQuestions(job, candidate) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not set');

  const prompt = `Generate 6 interview questions tailored to the following candidate and job requirements.\n\nJob requirements: ${job.requiredSkills?.join(', ') || 'N/A'} (min ${job.minExperience || 0} years)\n\nCandidate: ${candidate.name} - Skills: ${candidate.skills?.join(', ') || 'N/A'} - Experience: ${candidate.experience || 0} years\n\nProvide: 1) short list of suggested interview questions, 2) one-line rationale for each question.`;

  const body = {
    model: OPENROUTER_MODEL,
    messages: [ { role: 'user', content: prompt } ],
    temperature: 0.2,
    max_tokens: 800
  };

  const res = await axios.post(OPENROUTER_API, body, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    }
  });

  const content = res.data?.choices?.[0]?.message?.content || '';
  return content;
}

async function aiRecommendEmployees(payload = {}) {
  const apiKey = process.env.OPENROUTER_API_KEY;
  if (!apiKey) throw new Error('OPENROUTER_API_KEY not set');

  const mode = payload.mode || 'ranking';
  const employees = Array.isArray(payload.employees) ? payload.employees : [];
  const employee = payload.employee || employees[0] || {};

  const employeeList = employees.length > 0
    ? employees.map((item, index) => `${index + 1}. ${item.name} | Department: ${item.department} | Skills: ${(item.skills || []).join(', ') || 'None'} | Performance: ${item.performanceScore ?? 0} | Experience: ${item.experience ?? 0}`).join('\n')
    : `${employee.name || 'Employee'} | Department: ${employee.department || 'N/A'} | Skills: ${(employee.skills || []).join(', ') || 'None'} | Performance: ${employee.performanceScore ?? 0} | Experience: ${employee.experience ?? 0}`;

  let prompt = '';

  if (mode === 'promotion') {
    prompt = `Review this employee and suggest whether they should be promoted. Include a short recommendation, reasoning, and next step.\n\nEmployee:\n${employeeList}`;
  } else if (mode === 'training') {
    prompt = `Based on this employee profile, recommend 3 practical training suggestions to improve performance and skills.\n\nEmployee:\n${employeeList}`;
  } else if (mode === 'feedback') {
    prompt = `Generate concise AI feedback for this employee. Mention strengths, improvement areas, and one actionable next step.\n\nEmployee:\n${employeeList}`;
  } else {
    prompt = `Rank the following employees from strongest to weakest for promotion readiness. Include a short explanation for each employee, plus a training suggestion if needed.\n\nEmployees:\n${employeeList}`;
  }

  const body = {
    model: OPENROUTER_MODEL,
    messages: [{ role: 'user', content: prompt }],
    temperature: 0.2,
    max_tokens: 800
  };

  const res = await axios.post(OPENROUTER_API, body, {
    headers: {
      Authorization: `Bearer ${apiKey}`,
      'Content-Type': 'application/json'
    }
  });

  return res.data?.choices?.[0]?.message?.content || '';
}

module.exports = { aiRankAndExplain, aiGenerateInterviewQuestions, aiRecommendEmployees };
