const express = require('express');
const readingsController = require('../controllers/readings.controller');
const { requireAuth } = require('../middleware/auth.middleware');

const router = express.Router();

router.use(requireAuth);
router.get('/', readingsController.list);
router.post('/', readingsController.create);
router.put('/:id', readingsController.update);
router.delete('/:id', readingsController.remove);

module.exports = router;
