const Candidate = require('../models/Candidate');

exports.addCandidate = async (req, res) => {
  try {
    const { name, email, skills, experience, bio } = req.body;
    if (!name || !email) return res.status(400).json({ error: 'name and email are required' });

    const candidate = new Candidate({ name, email, skills: skills || [], experience: experience || 0, bio });
    await candidate.save();
    res.status(201).json(candidate);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal error' });
  }
};

exports.getCandidates = async (req, res) => {
  try {
    const list = await Candidate.find().sort({ createdAt: -1 }).lean();
    res.json(list);
  } catch (err) {
    console.error(err);
    res.status(500).json({ error: 'internal error' });
  }
};
