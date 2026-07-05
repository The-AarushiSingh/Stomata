import User from "../models/user.model.js";
import bcrypt from "bcrypt";
import genToken from "../utils/token.js";
import { sendOtpMail } from "../utils/mail.js"

//*SignUp
export const signUp = async (req, res) => {
  try {
    const { fullName, email, password, mobile, role } = req.body;
    let user = await User.findOne({ email });
    if (user) {
      return res
        .status(400)
        .json({
          message: "This email is registered with us. User already exists",
        });
    }

    const hashedPassword = await bcrypt.hash(password, 10);
    user = User.create({
      fullName,
      email,
      mobile,
      role,
      password: hashedPassword,
    });

    const token = await genToken(user._id);
    res.cookie("token", token, {
      secure: false,
      sameSite: strict,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    });
    /* 
        1. genToken(user._id)
        Creates a JWT token
        Contains user ID inside payload
        Used for authentication
        2. res.cookie("token", token, {...})
        Stores JWT inside browser cookie
        Cookie name = "token"
        Automatically sent with every request
        ⚙️ Cookie options explained
        🔒 httpOnly: true
        Frontend JS cannot access cookie
        Prevents XSS attacks
        Very important for security
        🌐 secure: false
        Cookie sent over HTTP (not HTTPS)
        In production → should be true
        secure: true // production only (HTTPS required)
        🧭 sameSite: "strict"
        Prevents cross-site requests from sending cookie
        Protects against CSRF attacks

        Other options:

        "strict" → most secure
        "lax" → slightly relaxed
        "none" → allows cross-site (needs secure: true)
        ⏳ maxAge: 7 * 24 * 60 * 60 * 1000
        Cookie expiry time
        Means 7 days
        Value is in milliseconds

        Breakdown:

        7 days × 24 hours × 60 min × 60 sec × 1000 ms
        */

        return res.status(201).json(user)
    } catch (err) {
        return res.status(500).json(error)
    }
};

//*SignIn
export const signIn = async (req, res) => {
  try {
    const {email, password} = req.body;
    const user = await User.findOne({ email });
    if (!user) {
      return res
        .status(400)
        .json({
          message: "User does not exists",
        });
    }

    const isMatched=await bcrypt.compare(password,user.password)
    if(!isMatched){
        return res.status(400).json({message:"Incorrect Password"})
    }

    const token = await genToken(user._id);
    res.cookie("token", token, {
      secure: false,
      sameSite: strict,
      maxAge: 7 * 24 * 60 * 60 * 1000,
      httpOnly: true,
    });
    
        return res.status(200).json(user)
    } catch (err) {
        return res.status(500).json(error)
    }
};


//*SignOut
export const signOut=async(req,res)=>{
    try {
        res.clearCookie("token")
        return res.status(200).json({message: "LogOut successfully"})
    } catch (error) {
        console.log(error)
    }
}

//*Reset Otp
//use nodemailer for email related stuffs
//srt up in utils mail.js

export const sendOtp=async(req,res)=>{
   try {
      const {email}=req.body
      const user=await User.findOne({email})
      if(!user){
         return res.status(400).json({message:"User does not exist."})
      }
      const otp=Math.floor(1000 + Math.random() * 9000).toString()
      user.resetOtp=otp
      user.otpExpires=Date.now()+5*60*1000
      user.isOtpVerified=false
      await user.save()
      await sendOtpMail(email,otp)
      return res.status(200).json({message:"otp sent successfully"})
    } catch (error) {
       return res.status(500).json(`send otp error ${error}`)
    }  
}

export const verifyOtp=async (req,res) => {
    try {
        const {email,otp}=req.body
        const user=await User.findOne({email})
        if(!user || user.resetOtp!=otp || user.otpExpires<Date.now()){
            return res.status(400).json({message:"invalid/expired otp"})
        }
        user.isOtpVerified=true
        user.resetOtp=undefined
        user.otpExpires=undefined
        await user.save()
        return res.status(200).json({message:"otp verify successfully"})
    } catch (error) {
         return res.status(500).json(`verify otp error ${error}`)
    }
}

export const resetPassword=async (req,res) => {
    try {
        const {email,newPassword}=req.body
        const user=await User.findOne({email})
    if(!user || !user.isOtpVerified){
       return res.status(400).json({message:"otp verification required"})
    }
    const hashedPassword=await bcrypt.hash(newPassword,10)
    user.password=hashedPassword
    user.isOtpVerified=false
    await user.save()
     return res.status(200).json({message:"password reset successfully"})
    } catch (error) {
         return res.status(500).json(`reset password error ${error}`)
    }
}


export const googleAuth=async (req,res) => {
    try {
        const {fullName,email,mobile,role}=req.body
        let user=await User.findOne({email})
        if(!user){
            user=await User.create({
                fullName,email,mobile,role
            })
        }

        const token=await genToken(user._id)
        res.cookie("token",token,{
            secure:false,
            sameSite:"strict",
            maxAge:7*24*60*60*1000,
            httpOnly:true
        })
  
        return res.status(200).json(user)


    } catch (error) {
         return res.status(500).json(`googleAuth error ${error}`)
    }
}