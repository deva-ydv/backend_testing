const User = require("../models/userModel");
const jwt = require("jsonwebtoken");
const bcrypt = require('bcrypt')
const userRegister = async (req, res) => {
  try {
    const { name, email, password } = req.body;
    if (!name || !email || !password) {
      return res.status(400).json({
        message: "all fields are required",
      });
    }
    const userExists = await User.findOne({ email }).select("_id");
    if (userExists) {
      return res.status(409).json({
        message: "user already exists",
      });
    }

    const hashpass = await bcrypt.hash(password, 10);
    const user = await User.create({ username: name, email, password: hashpass });

    return res.status(201).json({
      message: "user registered successfully",
      user: {
        id: user._id,
        name: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    console.error("registration error", error);
    return res.status(500).json({
      message: "internal server error",
    });
  }
};

const userLogin = async (req, res) => {
  try {
    const { email, password } = req.body;
    if (!email || !password) {
      return res.status(400).json({
        message: "all fields are required",
      });
    }
    const user = await User.findOne({ email });

    if (!user) {
      return res.status(409).json({
        message: "invalid credentials",
      });
    }

    const isMatch = await bcrypt.compare(password, user.password);

    if (!isMatch) {
      return res.status(400).json({
        message: "invalid credentials",
      });
    }

    const token = jwt.sign({ id: user._id }, process.env.JWT_SECRET, {
      expiresIn: "1d",
    });

    const cookieOptions = {
      httpOnly: true,
      sameSite: "strict",
      maxAge: 24 * 60 * 60 * 1000,
    };

    res.cookie("token", token, cookieOptions);

    return res.status(200).json({
      message: "login successfully",
      token,
      user: {
        id: user._id,
        username: user.username,
        email: user.email,
      },
    });
  } catch (error) {
    return res.status(500).json({
      message: error.message || "internal server error",
    });
  }
};


const userProfile = async (req, res) =>{
  const {username, email} = req.user;

  return res.json(200).json({
    message: 'user fetch successfully',
    user: {
      username, 
      email,
    }
  })
}


module.exports = {
  userRegister,
  userLogin,
  userProfile
};
