const {
  validateReadingInput,
  validateReadingId,
  validatePaginationQuery,
} = require('../validators/readings.validator');
const readingsService = require('../services/readings.service');

async function list(req, res, next) {
  try {
    const pagination = validatePaginationQuery(req.query);
    const result = await readingsService.listReadingsPaginated(
      req.userId,
      {
        date: req.query.date,
        startDate: req.query.startDate,
        endDate: req.query.endDate,
        slot: req.query.slot,
      },
      pagination
    );
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function create(req, res, next) {
  try {
    const input = validateReadingInput(req.body);
    const reading = await readingsService.createReading(req.userId, input);
    return res.status(201).json({ data: reading });
  } catch (error) {
    return next(error);
  }
}

async function update(req, res, next) {
  try {
    const readingId = validateReadingId(req.params.id);
    const input = validateReadingInput(req.body);
    const reading = await readingsService.updateReading(req.userId, readingId, input);
    return res.status(200).json({ data: reading });
  } catch (error) {
    return next(error);
  }
}

async function remove(req, res, next) {
  try {
    const readingId = validateReadingId(req.params.id);
    const result = await readingsService.deleteReading(req.userId, readingId);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

module.exports = { list, create, update, remove };
