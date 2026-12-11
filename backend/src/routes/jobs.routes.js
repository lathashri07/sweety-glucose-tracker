const express = require('express');
const jobsController = require('../controllers/jobs.controller');
const { requireAuth } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(requireAuth);
router.post('/daily-reminder', jobsController.triggerDailyReminder);

module.exports = router;