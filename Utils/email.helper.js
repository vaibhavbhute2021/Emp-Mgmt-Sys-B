// utils/email.helper.js
import nodemailer from 'nodemailer';

const transporter = nodemailer.createTransport({
    service: 'gmail',
    auth: {
        user: 'vaibsprotfolio1998@gmail.com',
        pass: 'ubqp pkry pqde tihz'
    }
});

// OTP email
export const sendOtpEmail = async ({ email, otp, name, subject, appName = "Dashboard" }) => {
    const mailOptions = {
        from: 'vaibsprotfolio1998@gmail.com',
        to: email,
        subject: subject || `${appName} Account Verification OTP`,
        html: `
            <html>
            <head><title>${appName} Account Verification OTP</title></head>
            <body>
                <h1>OTP Verification Request</h1>
                <p>Dear ${name},</p>
                <p>To proceed with your account, please verify this OTP (One Time Password).</p>
                <h2>${otp}</h2>
                <p>Thank you,<br>${appName} Team</p>
            </body>
            </html>
        `
    };

    return transporter.sendMail(mailOptions);
};

// 🔧 Add this new function ↓↓↓
export const sendPasswordResetEmail = async ({ email, name, token, appName = "Blogger" }) => {
    const mailOptions = {
        from: 'vaibsprotfolio1998@gmail.com',
        to: email,
        subject: `${appName} - Password Reset Request`,
        html: `
            <html>
            <head><title>Password Reset</title></head>
            <body>
                <h1>Password Reset Request</h1>
                <p>Dear ${name},</p>
                <p>We received a request to reset your password. Please click the button below:</p>
                <a href="${process.env.LIVE_URL}/resetPassword/${token}">
                    <button style="background-color:#4CAF50; color:white; padding:10px 20px; border:none; border-radius:5px;">Reset Password</button>
                </a>
                <p>This link is valid for 1 hour. If you didn’t request this, please ignore this email.</p>
                <p>Thank you,<br>${appName} Team</p>
            </body>
            </html>
        `
    };

    return transporter.sendMail(mailOptions);
};
