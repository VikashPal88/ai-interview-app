const userModel = require("../models/user.model.js");
const bcrypt = require("bcryptjs");
const jwt = require("jsonwebtoken");
const tokenBlacklistModel = require("../models/blacklist.model.js");

const TOKEN_EXPIRES_IN = "30d";
const TOKEN_MAX_AGE = 30 * 24 * 60 * 60 * 1000;
const isProduction = process.env.NODE_ENV === "production";

const tokenCookieOptions = {
  httpOnly: true,
  sameSite: isProduction ? "none" : "lax",
  secure: isProduction,
  path: "/",
  maxAge: TOKEN_MAX_AGE,
};

const clearTokenCookieOptions = {
  httpOnly: true,
  sameSite: tokenCookieOptions.sameSite,
  secure: tokenCookieOptions.secure,
  path: tokenCookieOptions.path,
};

function createAuthToken(user) {
  return jwt.sign(
    { id: user._id, username: user.username },
    process.env.JWT_SECRET,
    { expiresIn: TOKEN_EXPIRES_IN },
  );
}

/**
 * @name registerUserControler
 * @descriptionregister a new user, expects uername, email and password in the request
 * @access public
 */

async function registerUserController(req, res) {
  const { username, email, password } = req.body;

  if (!username || !email || !password) {
    return res.status(400).json({
      message: "Please provide username, email and password",
    });
  }

  const isSUerAlreadyExists = await userModel.findOne({
    $or: [{ username }, { email }],
  });

  if (isSUerAlreadyExists) {
    return res.status(400).json({
      message: "Account already exists with this email address or username",
    });
  }

  const hashPassword = await bcrypt.hash(password, 10);

  const user = await userModel.create({
    username,
    email,
    password: hashPassword,
  });

  const token = createAuthToken(user);

  res.cookie("token", token, tokenCookieOptions);

  res.status(201).json({
    message: "User registered successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}

/**
 * @name loginUserControler
 * @description login a user, expects email and password in the request
 * @access public
 */

async function loginUserController(req, res) {
  const { email, password } = req.body;

  const user = await userModel.findOne({ email });
  if (!user) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  const isPasswordValid = await bcrypt.compare(password, user.password);

  if (!isPasswordValid) {
    return res.status(400).json({
      message: "Invalid email or password",
    });
  }

  const token = createAuthToken(user);

  res.cookie("token", token, tokenCookieOptions);
  res.status(200).json({
    message: "User logged in successfully.",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}

/**
 * @name logoutUserControler
 * @description clear token from user cookies and add the token in blacklist
 * @access public
 */

async function logoutUserController(req, res) {
  const token = req.cookies.token;

  if (token) {
    await tokenBlacklistModel.create({ token });
  }

  res.clearCookie("token", clearTokenCookieOptions);
  res.status(200).json({
    message: "User logged out successfully",
  });
}

/**
 * @name getMeController
 * @description get the current logged-in user details
 * @access private
 */

async function getMeController(req, res) {
  if (!req.user) {
    return res.status(200).json({
      message: "No authenticated user.",
      user: null,
    });
  }

  const user = await userModel.findById(req.user.id);

  if (!user) {
    return res.status(200).json({
      message: "No authenticated user.",
      user: null,
    });
  }

  res.status(200).json({
    message: "User details fetched successfully",
    user: {
      id: user._id,
      username: user.username,
      email: user.email,
    },
  });
}

module.exports = {
  registerUserController,
  loginUserController,
  logoutUserController,
  getMeController,
};
