import mongoose from "mongoose";


    const userSchema =  mongoose.Schema({
    name: {
        type: String,
        required: [true, "name is required"]
    },

    email: {
        type: String,
        required: [true, "email is required"],
        unique:  [true, "email should be unique"],
        lowercase: true,
        trim: true,
        match: [/^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/, "invalid email format"]
    },

    password: {
        type: String,
        required: [true, "password is required"],
        trim: true,
        minLength: 8,
        select:false
    },

    role:{
         type: String,
         enum: ["user", "admin"],
         default: "user"
    },

    imageUrl: {
         type: String,
         default: "bd m"
    },

    refreshToken: {
         type: String,
         default: null,
         select:false
    },

    resetToken: {
         type: String,
         default: null,
    },

    resetTokenExpires: {
         type: Date,
         default: null
    },

    otp: {
         type: String,
         default: null,
         select:false
    },

    otpExpires: {
         type: Date,
         default: null,
         select:false
    },
    otpLastSentAt: {
    type: Date,
    default: null,
    select: false
}





      }, {timestamps: true});

      export const UserModel = mongoose.model("User", userSchema)