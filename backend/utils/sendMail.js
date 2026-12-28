import nodemailer from "nodemailer";
import { services } from "nodemailer/lib/well-known/services.js";

const transporter = nodemailer.createTransport({
    service: "gmail",
    auth:{
        user:  process.env.SENDER_EMAIL,
        pass:  process.env.SENDER_PASSWORD
    }
})

 export async function senderPasswordResetEmail(email, resetToken) {

    const resetLink = `${process.env.FRONTEND_URL}/reset-password/${resetToken}`;

    const resetEmail = {
        subject: "Ecommerce-Support | Password Reset Request",
        from: process.env.SENDER_EMAIL,
        to: email,
        

        html: `
            <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #f4f4f4; border-radius: 10px;">

                <div style="background: #111827; padding: 25px; text-align: center; border-radius: 10px;">
                    <h1 style="color: #facc15; margin: 0;">Ecommerce-Support</h1>
                </div>

                <div style="background: white; padding: 30px; margin-top: 20px; border-radius: 10px;">

                    <h2 style="color: #111827;">Password Reset Request</h2>

                    <p style="color: #555; font-size: 15px;">
                        Hello,
                    </p>

                    <p style="color: #555; font-size: 15px; line-height: 1.6;">
                        We received a request to reset the password for your Ecommerce-Support account.
                        Click the button below to create a new password.
                    </p>

                    <div style="text-align: center; margin: 30px 0;">
                        <a href="${resetLink}"
                           style="background: #facc15; color: #111827; padding: 14px 30px; text-decoration: none; border-radius: 6px; font-weight: bold;">
                            Reset Password
                        </a>
                    </div>

                    <p style="color: #555; font-size: 14px;">
                        This password reset link will expire in 15 minutes.
                    </p>

                    <p style="color: #555; font-size: 14px;">
                        If you did not request a password reset, you can safely ignore this email.
                    </p>

                    <p style="color: #555;">
                        Regards,<br/>
                        <strong>Ecommerce-Support Team</strong>
                    </p>

                </div>

                <p style="text-align: center; color: #999; font-size: 12px; margin-top: 20px;">
                    © 2026 Ecommerce-Support. All rights reserved.
                </p>

            </div>
        `
    };

    // Send email using your email transporter
     await transporter.sendMail(resetEmail)
}


 export async function sendOTPEmail(email, otp) {

const otpEmail = {
    subject: "Ecommerce-Support | Login OTP Verification",
    from: process.env.SENDER_EMAIL,
    to: email,

    html: `
        <div style="font-family: Arial, sans-serif; max-width: 600px; margin: auto; padding: 30px; background: #f4f4f4; border-radius: 10px;">

            <div style="background: #111827; padding: 25px; text-align: center; border-radius: 10px;">
                <h1 style="color: #facc15; margin: 0;">Ecommerce-Support</h1>
            </div>

            <div style="background: white; padding: 30px; margin-top: 20px; border-radius: 10px;">

                <h2 style="color: #111827;">OTP Login Verification</h2>

                <p style="color: #555; font-size: 15px;">
                    Hello,
                </p>

                <p style="color: #555; font-size: 15px; line-height: 1.6;">
                    We received a login request for your Ecommerce-Support account.
                    Please use the OTP below to verify your identity and complete your login.
                </p>

                <div style="text-align: center; margin: 30px 0; padding: 20px; background: #f9fafb; border-radius: 8px;">
                    <h1 style="color: #111827; letter-spacing: 10px; margin: 0;">
                        ${otp}
                    </h1>
                </div>

                <p style="color: #555; font-size: 14px;">
                    This OTP will expire in 15 minutes.
                </p>

                <p style="color: #555; font-size: 14px;">
                    Never share this OTP with anyone.
                </p>

                <p style="color: #555;">
                    Regards,<br/>
                    <strong>Ecommerce-Support Team</strong>
                </p>

            </div>

            <p style="text-align: center; color: #999; font-size: 12px; margin-top: 20px;">
                © 2026 Ecommerce-Support. All rights reserved.
            </p>

        </div>
    `
};

// Send OTP email
await transporter.sendMail(otpEmail);
}

export default transporter