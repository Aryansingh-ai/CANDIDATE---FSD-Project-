const Employee = require('../models/Employee');
const { matchCandidates } = require('../services/matcher');
const { aiRankAndExplain, aiGenerateInterviewQuestions, aiRecommendEmployees } = require('../services/openrouter');

exports.basicMatch = async (req, res) => {
  try {
    const job = req.body || {};
    const employees = await Employee.find().lean();
    const results = matchCandidates(employees, job);
    res.json(results);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal error' });
  }
};

exports.aiShortlist = async (req, res) => {
  try {
    const job = req.body || {};
    const employees = await Employee.find().lean();

    // Basic match first
    const basic = matchCandidates(employees, job);

    // Call AI for explanation and ranking text
    let aiText = '';
    try {
      aiText = await aiRankAndExplain(job, basic.slice(0, 10));
    } catch (aiErr) {
      console.warn('AI call failed:', aiErr.message);
      aiText = 'AI service unavailable.';
    }

    res.json({ basic, ai: aiText });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal error' });
  }
};

exports.interviewQuestions = async (req, res) => {
  try {
    const { candidateId, job } = req.body || {};
    if (!candidateId) return res.status(400).json({ error: 'candidateId required' });

    const candidate = await Employee.findById(candidateId).lean();
    if (!candidate) return res.status(404).json({ error: 'candidate not found' });

    let aiText = '';
    try {
      aiText = await aiGenerateInterviewQuestions(job || {}, candidate);
    } catch (err) {
      console.warn('AI questions failed:', err.message);
      return res.status(500).json({ error: 'AI service error' });
    }

    res.json({ questions: aiText });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal error' });
  }
};

exports.aiRecommend = async (req, res) => {
  try {
    const payload = req.body || {};
    const employees = await Employee.find().sort({ createdAt: -1 }).lean();
    const employee = payload.employeeId
      ? employees.find(item => String(item._id) === String(payload.employeeId))
      : null;

    const recommendation = await aiRecommendEmployees({
      mode: payload.mode || 'ranking',
      employees,
      employee: employee || payload.employee || employees[0] || {}
    });

    res.json({ recommendation, employees });
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal error' });
  }
};
