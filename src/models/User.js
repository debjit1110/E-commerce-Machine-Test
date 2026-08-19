const mongoose = require("mongoose");

const userSchema = new mongoose.Schema(
  {
    username: {
      type: String,
      required: [true , "Username already exist"],
      trim: true,
    },
    email: {
      type: String,
      required: true,
      unique: [true , "This email is already exists"],
      lowercase: true,
      trim: true,
    },
    password: {
      type: String,
      required: true,
    },
  },
  {
    timestamps: true
  }
);

module.exports = mongoose.model("User", userSchema);
