const express = require('express');
const router = express.Router();

const employees = require('./controllers/employees');
const auth = require('./controllers/auth');
const match = require('./controllers/match');
const { protect } = require('./middleware/auth');

router.post('/auth/signup', auth.signup);
router.post('/auth/login', auth.login);
router.get('/auth/me', protect, auth.me);

router.post('/employees', protect, employees.addEmployee);
router.get('/employees', employees.getEmployees);
router.get('/employees/search', employees.searchEmployees);
router.put('/employees/:id', protect, employees.updateEmployee);
router.delete('/employees/:id', protect, employees.deleteEmployee);

router.post('/candidates', protect, employees.addEmployee);
router.get('/candidates', employees.getEmployees);

router.post('/match', match.basicMatch);
router.post('/ai/shortlist', protect, match.aiShortlist);
router.post('/ai/recommend', protect, match.aiRecommend);
router.post('/ai/questions', protect, match.interviewQuestions);

module.exports = router;
