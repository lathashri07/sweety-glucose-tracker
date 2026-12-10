const { validateRegister, validateLogin } = require('../validators/auth.validator');
const authService = require('../services/auth.service');

async function register(req, res, next) {
  try {
    const input = validateRegister(req.body);
    const result = await authService.registerUser(input);
    return res.status(201).json(result);
  } catch (error) {
    return next(error);
  }
}

async function login(req, res, next) {
  try {
    const input = validateLogin(req.body);
    const result = await authService.loginUser(input);
    return res.status(200).json(result);
  } catch (error) {
    return next(error);
  }
}

async function me(req, res, next) {
  try {
    const user = await authService.getUserById(req.userId);
    return res.status(200).json({ user });
  } catch (error) {
    return next(error);
  }
}

module.exports = { register, login, me };
