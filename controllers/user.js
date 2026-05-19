import bcrypt from "bcrypt";
import jwt from "jsonwebtoken";
import sendMail from "../middlewares/sendMail.js";
import { user as User } from "../models/user.js";
import TryCatch from "../middlewares/TryCatch.js";

export const register =TryCatch(async(req,res)=>{
  const { email, name, password } = req.body;

    // ✅ check existing user
    const existingUser = await User.findOne({ email });

    if (existingUser) {
      return res.status(400).json({
        message: "User Already exists",
      });
    }

    // ✅ hash password
    const hashPassword = await bcrypt.hash(password, 10);

    // ✅ create user object (not DB yet)
    const newUser = {
      name,
      email,
      password: hashPassword,
    };

    // ✅ generate OTP (6 digit)
    const otp = Math.floor(100000 + Math.random() * 900000);

    // ✅ create token
    const activationToken = jwt.sign(
      {
        user: newUser,
        otp,
      },
      process.env.ACTIVATION_SECRET, // ✅ FIXED
      {
        expiresIn: "5m",
      }
    );

    // ✅ mail data
    const data = {
      name,
      otp,
    };

    await sendMail(email, "CodeWithSanowar", data);

    res.status(200).json({
      message: "Otp sent to your mail",
      activationToken,
    });
})


export const verifyUser = TryCatch(async (req, res) => {
  const { otp, activationToken } = req.body;

  if (!activationToken) {
    return res.status(400).json({
      message: "Activation token is required",
    });
  }

  const verify = jwt.verify(
    activationToken,
    process.env.ACTIVATION_SECRET
  );

  if (verify.otp !== Number(otp)) {
    return res.status(400).json({
      message: "Wrong Otp",
    });
  }

  await User.create({
    name: verify.user.name,
    email: verify.user.email,
    password: verify.user.password,
  });

  const createdUser = await User.findOne({ email: verify.user.email });
  const token = jwt.sign({ _id: createdUser._id }, process.env.jwt_sec, {
    expiresIn: "15d",
  });
  res.json({
    message: "User verified successfully",
    token,
    user: createdUser,
  });
});

export const loginUser = TryCatch(async(req,res)=>{
  const {email, password} = req.body;

  const user = await User.findOne({email})

  if(!user) return res.status(400).json({
    message: "No User with this Email",
  });

  const mathPassword = await bcrypt.compare(password, user.password);

  if(!mathPassword) return res.status(400).json({
    message: "Wrong Password",
  });


  const token = jwt.sign({_id: user._id}, process.env.jwt_sec, {
    expiresIn: "15d",
  });


  res.json({
    message: `Welcome back ${user.name}`,
    token,
    user,
  })
});


export const myProfile = TryCatch(async(req,res)=>{
  const user = await User.findById(req.user._id);

  res.json({
    user,
  });
});
