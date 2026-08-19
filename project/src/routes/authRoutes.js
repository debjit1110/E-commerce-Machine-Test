// const express = require("express");
// const authRouter = express.Router();
const {Router} = require('express')
const authRouter = Router(); 
const authControler = require("../controllers/authController");
const authMiddleware = require("../middlewares/authMiddleware");


/**
 * @route POST /api/auth/register
 * @description Register a new User
 * @access Public
 */
authRouter.post("/register", authControler.registerUserController)

/**
 * @route POST /api/auth/login
 * @description Login a new User with email and password
 * @access Public
 */

authRouter.post("/login", authControler.loginUserController)



/**
 * @route Get /api/auth/getme
 * @description Get the current user data from the token
 * @access Public
 */

authRouter.get("/getme",authMiddleware.authUser , authControler.getMeUserController)

module.exports = authRouter