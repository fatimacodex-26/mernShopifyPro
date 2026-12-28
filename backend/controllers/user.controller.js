import { UserModel } from "../models/user.model.js";
import { ProductModel } from "../models/product.model.js";
import bcrypt  from  "bcrypt"
import jwt from 'jsonwebtoken'
import crypto from 'crypto'
import {senderPasswordResetEmail, sendOTPEmail} from "../utils/sendMail.js"
import { generateRefreshToken, generateToken, hashToken } from "../utils/generateToken.js";
import path from 'path';
import {supabase} from '../config/supabase.js'


async function registerUser(req, res, next) {
  try {
     const {name, email, password} = req.body;
  

       if(!name ||  !email || !password) {
        res.status(422)
        throw new Error("name email password is required")
    }

    if(password.length < 8) {
         res.status(422)
        throw new Error("password must be at least 8 digit long")
    }

    const userExist = await UserModel.findOne({email});

    if(userExist) {
           res.status(409) // conflict
        throw new Error("email already registered")
    }
        else {
            // phly password ko hash kro
            const salt = await bcrypt.genSalt(10)
            const hashPass = await bcrypt.hash(password, salt)
            
            await UserModel.create({ name, email: email.trim().toLowerCase(), password: hashPass, role: "user" });
                 res.status(201).json({message:"Account created!"})
        }
    } catch (error) {
      next(error)
      }
   }

//  async function loginUser(req, res, next) {

//      const {email, password} = req.body;

//        if(!email || !password) {
//         res.status(422)
//         throw new Error("email password is required")
//     }

//     const isPasswordCorrect = await bcrypt.compare(
//     password,
//     userRecord.password
// );

// if (!isPasswordCorrect) {
//     res.status(401);
//     throw new Error("Incorrect password");
// }

//     if(password.length < 8) {
//          res.status(422)
//         throw new Error("Incorrect password")
//     }

//     const userRecord = await UserModel.findOne({email}).select("+password");

//     if(!userRecord) {
//            res.status(401) // unauthorized user
//         throw new Error("invalid email or account does not exist")
//     }
//         else {

//                 //   generate 6 digit otp in js
//                 const otp = Math.floor(100000 + Math.random() * 900000).toString();
//                 const otpExpiry = Date.now() + (5*60*1000)

//                 userRecord.otp = otp;
//                 userRecord.otpExpires = otpExpiry;
//                 await userRecord.save();

//                 try {
//                     await sendOTPEmail(userRecord.email, otp)
//                 } catch (error) {
//                     userRecord.otp = null;
//                     userRecord.otpExpires = null;
//                     await userRecord.save()
//                        res.status(500)
//                        throw new Error("Failed to send OTP")
//                 }
                  
//                 res.status(200).json({
//                     success: true,
//                     message: "OTP has been sent to your email!, xheck it"                })

//                     const otp = crypto.randomInt(100000, 1000000).toString();

// const now = new Date();

// userRecord.otp = otp;
// userRecord.otpExpires = new Date(now.getTime() + 5 * 60 * 1000);
// userRecord.otpLastSentAt = now;

// await userRecord.save();

// try {
//     await sendOTPEmail(userRecord.email, otp);
// } catch (error) {
//     userRecord.otp = null;
//     userRecord.otpExpires = null;
//     userRecord.otpLastSentAt = null;

//     await userRecord.save();

//     res.status(500);
//     throw new Error("Failed to send OTP");
// }

// return res.status(200).json({
//     success: true,
//     message: "OTP sent successfully. Please check your email."
// });



//         //     // agr user exist krta h tw password compare kro
//         //    const isPasswordCorrect = await bcrypt.compare(password, userRecord.password);

//         //        //   age nh krta tw ye wrna else run
//         //    if(!isPasswordCorrect) {
//         //      res.status(401) // unauthorized
//         //      throw new Error("Incorrect password")
//         //    } 
//         // //    else { res.status(200).json({message: "login successfully!"}) }
//         //  } 
//         //             // generate access token
//         //      const token = generateToken(userRecord.email, userRecord.role)   // access token
//         //      const refreshToken = generateRefreshToken(userRecord._id);       // refresh token
//         //      const hashRefreshToken = hashToken(refreshToken)                 // refreshToken in hashForm
//         //       userRecord.refreshToken = hashRefreshToken;
//         //       await userRecord.save()

//         //      UserModel.updateOne(
//         //         {id: userRecord._id},
//         //         {refreshToken: hashRefreshToken}
//         //      )

//         //     res.status(200).json({message: "login successfully!", token, refreshToken})
            
//         }
//     }


async function loginUser(req, res, next) {
    try {

        // STEP 1: Get email and password from request body
        const { email, password } = req.body;

        // STEP 2: Check required fields
        if (!email || !password) {
            res.status(422);
            throw new Error("Email and password are required");
        }

        // STEP 3: Find user in database
        // password field has select:false in UserModel,
        // so we explicitly select it.
        const userRecord = await UserModel.findOne({
            email: email.trim().toLowerCase()
        }).select("+password +otp +otpExpires +otpLastSentAt");

        // STEP 4: Check whether user exists
        if (!userRecord) {
            res.status(401);
            throw new Error("Invalid email or password");
        }

        // STEP 5: Check password length
        if (password.length < 8) {
            res.status(401);
            throw new Error("Invalid email or password");
        }

        // STEP 6: Compare entered password with hashed password
        const isPasswordCorrect = await bcrypt.compare(
            password,
            userRecord.password
        );

        // If password is incorrect, stop login
        if (!isPasswordCorrect) {
            res.status(401);
            throw new Error("Invalid email or password");
        }

        // STEP 7: Check OTP cooldown (60 seconds)
        if (userRecord.otpLastSentAt) {

            const elapsed =
                Date.now() - userRecord.otpLastSentAt.getTime();

            const cooldown = 60 * 1000;

            if (elapsed < cooldown) {

                const remaining = Math.ceil(
                    (cooldown - elapsed) / 1000
                );

                res.status(429);

                throw new Error(
                    `Please wait ${remaining} seconds before requesting OTP`
                );
            }
        }

        // STEP 8: Generate secure 6-digit OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        // STEP 9: Set OTP expiry (5 minutes)
        const now = new Date();

        const otpExpiry = new Date(
            now.getTime() + 5 * 60 * 1000
        );

        // STEP 10: Save OTP and expiry in database
        userRecord.otp = otp;
        userRecord.otpExpires = otpExpiry;
        userRecord.otpLastSentAt = now;

        await userRecord.save();

        // STEP 11: Send OTP to user's email
        try {

            await sendOTPEmail(userRecord.email, otp);

        } catch (error) {

            // If email fails, clear OTP from database
            userRecord.otp = null;
            userRecord.otpExpires = null;
            userRecord.otpLastSentAt = null;

            await userRecord.save();

            res.status(500);
            throw new Error("Failed to send OTP email");
        }

        // STEP 12: Send success response
        return res.status(200).json({
            success: true,
            message: "OTP sent successfully. Please check your email."
        });

    } catch (error) {

        // Pass errors to Express error middleware
        next(error);
    }
}



export async function verifyOTP(req, res, next) {
    try {
        const { email, otp } = req.body;

        // Validate input
        if (!email || !otp) {
            res.status(422);
            throw new Error("Email and OTP are required");
        }

        // Find user and retrieve hidden OTP fields
        const userRecord = await UserModel.findOne({
            email: email.trim().toLowerCase()
        }).select("+otp +otpExpires +otpLastSentAt");

        if (!userRecord) {
            res.status(401);
            throw new Error("Invalid OTP");
        }

        // Compare OTP
        if (
            !userRecord.otp ||
            userRecord.otp !== String(otp).trim()
        ) {
            res.status(401);
            throw new Error("Invalid OTP");
        }

        // Check expiry
        if (
            !userRecord.otpExpires ||
            userRecord.otpExpires.getTime() <= Date.now()
        ) {
            res.status(401);
            throw new Error("OTP expired. Please login again.");
        }

        // Generate access token
        const token = generateToken(
            userRecord.email,
            userRecord.role
        );

        // Generate refresh token
        const refreshToken = generateRefreshToken(
            userRecord._id
        );

        // Store hashed refresh token
        userRecord.refreshToken = hashToken(refreshToken);

        // Clear OTP after successful verification
        userRecord.otp = null;
        userRecord.otpExpires = null;
        userRecord.otpLastSentAt = null;

        // Save all changes once
        await userRecord.save();

        return res.status(200).json({
            success: true,
            message: "Login successfully!",
            token,
            refreshToken
        });

    } catch (error) {
        next(error);
    }
}



export async function resendOTP(req, res, next) {
    try {
        const { email } = req.body;

        if (!email) {
            res.status(422);
            throw new Error("Email is required");
        }

        // Find user and retrieve OTP fields
        const userRecord = await UserModel.findOne({ email })
            .select("+otp +otpExpires +otpLastSentAt");

        if (!userRecord || !userRecord.otp) {
            res.status(400);
            throw new Error("Please login first to request an OTP");
        }

        // Check 60 seconds cooldown
        if (userRecord.otpLastSentAt) {
            const elapsed =
                Date.now() - userRecord.otpLastSentAt.getTime();

            const cooldown = 60 * 1000;

            if (elapsed < cooldown) {
                const remaining = Math.ceil(
                    (cooldown - elapsed) / 1000
                );

                res.status(429);
                throw new Error(
                    `Please wait ${remaining} seconds before requesting another OTP`
                );
            }
        }

        // Generate new OTP
        const otp = crypto.randomInt(100000, 1000000).toString();

        const now = new Date();

        userRecord.otp = otp;
        userRecord.otpExpires = new Date(
            now.getTime() + 5 * 60 * 1000
        );
        userRecord.otpLastSentAt = now;

        await userRecord.save();

        // Send email
        try {
            await sendOTPEmail(userRecord.email, otp);
        } catch (error) {
            userRecord.otp = null;
            userRecord.otpExpires = null;
            userRecord.otpLastSentAt = null;

            await userRecord.save();

            res.status(500);
            throw new Error("Unable to send OTP");
        }

        return res.status(200).json({
            success: true,
            message: "New OTP sent successfully"
        });

    } catch (error) {
        next(error);
    }
}

async function getProfile(req, res, next) {
             const userData = req.user;
             res.status(200).json(userData)
  }

// async function refreshAccessToken(req, res, next) {
//     try {
//         const {refreshToken} = req.body;
//         if(!refreshToken){
//             res.status(401)
//             throw new Error("Refresh Token is required")
//         }

//         let decode;

//         try {
//              decode = jwt.verify(refreshToken, process.env.SECRET_KEY)  // verification + decrypt
//         } catch (error) {
//             res.status(401)
//             throw new Error("Invalid or expired refresh token")
//         }

//           const userDetail = await UserModel.findById(decode.id);
//           const newAccessToken      = generateToken(userDetail.email, userDetail.role);
//           const newRefreshToken     = generateRefreshToken(userDetail._id)
//           const newHashRefreshToken = hashToken(newRefreshToken)

//            await UserModel.findOneAndUpdate(
//             {_id: userDetail._id,  refreshToken: hashToken(refreshToken) },
//             {refreshToken: newRefreshToken}
//            )
//            res.status(200).json({
//             success: true, 
//             token:  newAccessToken,
//             refreshToken: newRefreshToken
//         })
//     }
//         catch(error) {
//            next(error)
//         }
//     }


async function refreshAccessToken(req, res, next) {
    try {
        const { refreshToken } = req.body;

        if (!refreshToken) {
            res.status(401);
            throw new Error("Refresh token is required");
        }

        // Verify incoming refresh token
        let decoded;

        try {
            decoded = jwt.verify(
                refreshToken,
                process.env.SECRET_KEY
            );
        } catch {
            res.status(401);
            throw new Error("Invalid or expired refresh token");
        }

        // Find user and retrieve stored hashed token
        const userRecord = await UserModel.findById(decoded.id)
            .select("+refreshToken");

        if (!userRecord) {
            res.status(401);
            throw new Error("Invalid refresh token");
        }

        // Compare incoming token hash with database hash
        if (userRecord.refreshToken !== hashToken(refreshToken)) {
            res.status(401);
            throw new Error("Invalid refresh token");
        }

        // Generate new tokens
        const newAccessToken = generateToken(
            userRecord.email,
            userRecord.role
        );

        const newRefreshToken = generateRefreshToken(
            userRecord._id
        );

        // Save hashed new refresh token
        userRecord.refreshToken = hashToken(newRefreshToken);

        await userRecord.save();

        return res.status(200).json({
            success: true,
            message: "Tokens refreshed successfully",
            token: newAccessToken,
            refreshToken: newRefreshToken
        });

    } catch (error) {
        next(error);
    }
}


async function forgotPassword(req, res, next) {
    try{
         const {email} = req.body;

             //  email db m nh mily tw
        if(!email){
            res.status(422);
            throw new Error("Please Provide Email...")
        }
            // agr email mil jti h tw db m find kro
            const userRecord = await UserModel.findOne({email})

            // agr db m record naa mily tw
            if(!userRecord){
                return res.status(200).json({
                    success: true,
                    message: "If your email is register, you will receive reset email..."})
         }

             //  generate resetToken & resetTokenExpiry

         const resetToken = crypto.randomBytes(32).toString('hex');
         const resetTokenExpiry = Date.now() + 15*60*1000;

               //    resetToken & resetTokenExpiry save in db on user document
         userRecord.resetToken = resetToken;
         userRecord.resetTokenExpires = resetTokenExpiry;
         await userRecord.save()

         try{
              await senderPasswordResetEmail(userRecord.email, resetToken)
         } catch(error){
            userRecord.resetToken = null;
            userRecord.resetTokenExpires = null;
            await userRecord.save();

               res.status(500);
               throw new Error("Unable to send email at the moment, try again later...")
         }
                 // age userRecord sy user ki email or resetToken proper mila h tw
                 res.status(200).json({
                    success: true,
                    message: "If your email is register, you will receive reset email..."})
        } catch(error){
               next(error)
    }
}    

async function resetPassword(req, res, next) {

         // user sy new & confirm pass lo
    const {newPassword, confirmPassword} = req.body;   
    const {token} = req.params;

        // agr token nh aya?
        if(!token){
        res.status(400) // bad request
        throw new Error("Linked expired or invalid Link")
    }
      
         // new & confirm Pass diye hn user ny?
        if(!newPassword || !confirmPassword){
            res.status(422);    // unprocessible "server ko koi cheez dna bhool gy"
            throw new Error("Provide new & confirm password...")
        }

         //  check pass length?
         if(newPassword.length < 8){
            res.status(422);    
            throw new Error("Password must be 8 digits...")
        }

        // new & confirm pass match kro?
        if(newPassword.trim() !== confirmPassword.trim()) {
             res.status(422);   
            throw new Error("Password do not match...")
        }
             // token ki help sy user ka record lao
            const userData = await UserModel.findOne({
             resetToken: token,
             resetTokenExpires: { $gt: Date.now() }
         })

             // agr record naa mily user ka
            if(!userData){
                 res.status(404);   
            throw new Error("Expired or invalid link...")
            }

            const salt = await bcrypt.genSalt(10)
            const newHashPass = await bcrypt.hash(newPassword, salt)

            userData.password = newHashPass;
            userData.resetToken = null;
            userData.resetTokenExpires = null
            await userData.save();

            res.status(200).json({message: "Password changes,you can now login with your new password!"})
}

async function uploadProfileImage(req, res, next) {
    try{
        if(!req.file){
            res.status(400)
            throw new Error("Please select image first...")
        } 

           const extension = path.extname(req.file.originalname)
           const fileName = "e-commerce" + Date.now() + extension;

                 // supabase pr bhj dn
             const result = await supabase.storage
             .from(process.env.BUCKET_NAME)        // bucket name do
             .upload(fileName, req.file.buffer, {contentType: req.file.mimetype  })    // path file ka + ram sy ly lo

              //   image nh gai or koi error aa gya
             const uploadError = req.error;
             if(uploadError){
                res.status(500)
                 throw new Error("Unable to upload image...")
             }

                //   image chli gai koi error nh aya
             const urlResult = supabase.storage
             .from(process.env.BUCKET_NAME)
             .getPublicUrl(fileName);

             const supabaseImageURL = urlResult.data.publicUrl;
             const userRecord = await UserModel.findById(req.user._id)
             userRecord.imageUrl = supabaseImageURL;
             await userRecord.save()

             res.status(201).json({
                success: true,
                message: "Image uploaded",
                imageUrl: supabaseImageURL
             })
    } catch(error){
          next(error)
    }
}





export default {
    registerUser, 
    loginUser,
    verifyOTP,
    resendOTP,
    getProfile,
    refreshAccessToken,
    forgotPassword,
    resetPassword,
    uploadProfileImage
}