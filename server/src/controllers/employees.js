const Employee = require('../models/Employee');

function normalizeSkills(skills) {
  if (Array.isArray(skills)) {
    return skills.map(skill => String(skill).trim()).filter(Boolean);
  }

  if (typeof skills === 'string') {
    return skills.split(',').map(skill => skill.trim()).filter(Boolean);
  }

  return [];
}

function buildEmployeeQuery(query = {}) {
  const mongoQuery = {};
  const { department, search, skills } = query;

  if (department) {
    mongoQuery.department = new RegExp(`^${String(department).trim().replace(/[.*+?^${}()|[\]\\]/g, '\\$&')}$`, 'i');
  }

  if (search) {
    const term = String(search).trim();
    const regex = new RegExp(term.replace(/[.*+?^${}()|[\]\\]/g, '\\$&'), 'i');
    mongoQuery.$or = [
      { name: regex },
      { email: regex },
      { department: regex },
      { skills: regex }
    ];
  }

  if (skills) {
    const parsedSkills = normalizeSkills(skills);
    if (parsedSkills.length > 0) {
      mongoQuery.skills = { $in: parsedSkills };
    }
  }

  return mongoQuery;
}

function normalizeEmployee(employee) {
  return {
    ...employee,
    department: employee.department || 'General',
    performanceScore: Number.isFinite(employee.performanceScore) ? employee.performanceScore : 0
  };
}

function validateEmployeePayload(payload, partial = false) {
  const errors = [];
  const allowedScore = (value) => Number.isFinite(value) && value >= 0 && value <= 100;

  if (!partial || payload.name !== undefined) {
    if (!String(payload.name || '').trim()) errors.push('name is required');
  }
  if (!partial || payload.email !== undefined) {
    if (!String(payload.email || '').trim()) errors.push('email is required');
  }
  if (!partial || payload.department !== undefined) {
    if (!String(payload.department || '').trim()) errors.push('department is required');
  }
  if (!partial || payload.performanceScore !== undefined) {
    const score = Number(payload.performanceScore);
    if (!allowedScore(score)) errors.push('performanceScore must be between 0 and 100');
  }
  if (!partial || payload.experience !== undefined) {
    const experience = Number(payload.experience);
    if (!Number.isFinite(experience) || experience < 0) errors.push('experience must be a non-negative number');
  }

  return errors;
}

exports.addEmployee = async (req, res) => {
  try {
    const payload = req.body || {};
    const validationErrors = validateEmployeePayload(payload);
    if (validationErrors.length > 0) {
      return res.status(400).json({ error: 'Validation error', details: validationErrors });
    }

    const email = String(payload.email).trim().toLowerCase();
    const existing = await Employee.findOne({ email });
    if (existing) {
      return res.status(409).json({ error: 'Duplicate email' });
    }

    const employee = await Employee.create({
      name: String(payload.name).trim(),
      email,
      department: String(payload.department).trim(),
      skills: normalizeSkills(payload.skills),
      performanceScore: Number(payload.performanceScore),
      experience: Number(payload.experience)
    });

    return res.status(201).json(employee);
  } catch (err) {
    console.error(err);
    if (err.code === 11000) {
      return res.status(409).json({ error: 'Duplicate email' });
    }
    return res.status(500).json({ error: 'internal error' });
  }
};

exports.getEmployees = async (req, res) => {
  try {
    const list = await Employee.find(buildEmployeeQuery(req.query)).sort({ createdAt: -1 }).lean();
    return res.json(list.map(normalizeEmployee));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal error' });
  }
};

exports.searchEmployees = async (req, res) => {
  try {
    const list = await Employee.find(buildEmployeeQuery(req.query)).sort({ createdAt: -1 }).lean();
    return res.json(list.map(normalizeEmployee));
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal error' });
  }
};

exports.updateEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const payload = req.body || {};
    const validationErrors = validateEmployeePayload(payload, true);
    if (validationErrors.length > 0) {
      return res.status(400).json({ error: 'Validation error', details: validationErrors });
    }

    if (payload.email) {
      const email = String(payload.email).trim().toLowerCase();
      const duplicate = await Employee.findOne({ email, _id: { $ne: id } });
      if (duplicate) {
        return res.status(409).json({ error: 'Duplicate email' });
      }
      payload.email = email;
    }

    if (payload.skills !== undefined) {
      payload.skills = normalizeSkills(payload.skills);
    }

    const updated = await Employee.findByIdAndUpdate(id, payload, {
      new: true,
      runValidators: true
    });

    if (!updated) {
      return res.status(404).json({ error: 'employee not found' });
    }

    return res.json(updated);
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal error' });
  }
};

exports.deleteEmployee = async (req, res) => {
  try {
    const { id } = req.params;
    const deleted = await Employee.findByIdAndDelete(id);
    if (!deleted) {
      return res.status(404).json({ error: 'employee not found' });
    }

    return res.json({ message: 'Employee deleted successfully' });
  } catch (err) {
    console.error(err);
    return res.status(500).json({ error: 'internal error' });
  }
};
