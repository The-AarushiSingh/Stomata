import mongoose from "mongoose";

const userSchema = new mongoose.Schema(
  {
    fullName: {
      type: String,
      minlength: 3,
      maxlength: 50,
    },
    email: {
      type: String,
      required: true,
      unique: true,
      lowercase: true,
      trim: true,
      match: [/^\S+@\S+\.\S+$/, "Please enter a valid email"],
    },
    password: {
      type: String,
      required: true,
      minlength: 8,
    },
    mobile: {
      type: String,
      //it's not recommended to use Number because you can lose leading zeros, can't store +, and it makes validation and formatting less flexible.
      required: true,
      match: [/^\d{10}$/, "Mobile number must be 10 digits"],
    },
    role: {
      type: String,
      enum: ["user", "owner", "deliveryAgent"],
      default: "user",
    },
    resetOtp:{
      type:String,
      isOtpVerified:{
        type:Boolean,
        default:false
      },
      otpExpires:{
        type:Date
      }
    }
  },
  {
    timestamps: true,
  },
);

const User = mongoose.model("User", userSchema);

export default User;
