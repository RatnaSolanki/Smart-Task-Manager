const jwt = require("jsonwebtoken");
const userService = require("../services/userService");
const emailService = require("../services/emailService");
const { sendSuccess, sendError } = require("../utils/response");
const logger = require("../utils/logger");

const signTokens = (user) => ({
  accessToken: jwt.sign({ id: user._id, role: user.role }, process.env.JWT_SECRET, {
    expiresIn: process.env.JWT_EXPIRES_IN,
  }),
  refreshToken: jwt.sign({ id: user._id }, process.env.JWT_REFRESH_SECRET, {
    expiresIn: process.env.JWT_REFRESH_EXPIRES_IN,
  }),
});

exports.register = async (req, res) => {
  const { fullName, name, email, password } = req.body;  // accept both
  const userName = fullName || name;                      // use whichever is sent

  const existing = await userService.findByEmail(email);
  if (existing) return sendError(res, "Email already registered", 409);

  const user = await userService.createUser({ name: userName, email, password });
  const tokens = signTokens(user);
  await userService.updateUser(user._id, { refreshToken: tokens.refreshToken });

  emailService.sendWelcomeEmail(user);
  logger.info(`New user: ${email}`);
  sendSuccess(res, { user, ...tokens }, "Registration successful", 201);
};

exports.login = async (req, res) => {
  const { email, password } = req.body;
  const user = await userService.findByEmail(email);
  if (!user) return sendError(res, "Invalid credentials", 401);

  const passwordOk = await user.comparePassword(password);
  if (!passwordOk) return sendError(res, "Invalid credentials", 401);
  if (!user.isActive) return sendError(res, "Account deactivated", 403);

  const tokens = signTokens(user);
  await userService.updateUser(user._id, { refreshToken: tokens.refreshToken, lastLogin: new Date() });
  logger.info(`Login: ${email}`);
  sendSuccess(res, { user, ...tokens }, "Login successful");
};

exports.refresh = async (req, res) => {
  try {
    const { refreshToken } = req.body;
    const decoded = jwt.verify(refreshToken, process.env.JWT_REFRESH_SECRET);
    const user = await userService.findById(decoded.id);
    if (!user) return sendError(res, "Invalid token", 401);

    const tokens = signTokens(user);
    await userService.updateUser(user._id, { refreshToken: tokens.refreshToken });
    sendSuccess(res, tokens, "Token refreshed");
  } catch {
    sendError(res, "Invalid or expired refresh token", 401);
  }
};

exports.logout = async (req, res) => {
  await userService.updateUser(req.user._id, { refreshToken: null });
  sendSuccess(res, null, "Logged out");
};

exports.getMe = (req, res) => sendSuccess(res, { user: req.user });