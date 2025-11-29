import { send, sendServerError } from '../Helper/responceHelper.js';
import mongoose from 'mongoose';
import User from '../Models/User.js';
import Role from '../Models/Role.js'
import bcrypt from 'bcryptjs';
import Department from '../Models/Department.js';
import { sendOtpEmail, sendPasswordResetEmail } from '../Utils/email.helper.js';
import { verifyRefreshToken, generateAccessToken, generateRefreshToken } from '../Utils/jwt.helper.js';
import UserToken from '../Models/userToken.js';
import jwt from 'jsonwebtoken';
import RefreshToken from '../Models/RefreshToken.js';
import parseDurationMs from '../Helper/parseDuration.js'

function generateOTP() {
    return Math.floor(100000 + Math.random() * 900000).toString();
}

export const createEmployee = async (req, res, next) => {

    try {

        const { fname, lname, email, password, address, phone, skills } = req.body;

        // Basic validations
        if (!fname || String(fname).trim() === '') {
            return send(res, 400, false, 'First name is required.', null);
        }
        if (!lname || String(lname).trim() === '') {
            return send(res, 400, false, 'Last name is required.', null);
        }
        if (!email || String(email).trim() === '') {
            return send(res, 400, false, 'Email is required.', null);
        }
        if (!password || String(password).length < 6) {
            return send(res, 400, false, 'Password is required and must be at least 6 characters.', null);
        }

        // Uniqueness checks
        const existingEmail = await User.findOne({ email: String(email).toLowerCase().trim() });
        if (existingEmail) return send(res, 409, false, 'Email already in use.', null);

        if (phone) {
            const existingPhone = await User.findOne({ phone: String(phone).trim() });
            if (existingPhone) return send(res, 409, false, 'Phone already in use.', null);
        }


        // ✅ Hash password
        const hashedPassword = await bcrypt.hash(password, 10);

        // ✅ Get EMPLOYEE role ID
        let employeeRole = await Role.findOne({ role: "EMPLOYEE" });
        if (!employeeRole) {
            // Create the role if not found
            employeeRole = await Role.create({ role: "EMPLOYEE" });
        }

        // ✅ Get EMPLOYEE Department
        let employeeDept = await Department.findOne({ department: "LIBRARY" });
        if (!employeeDept) {
            // Create the role if not found
            employeeDept = await Department.create({ department: "LIBRARY" });
        }



        // ✅ Generate custom unique Employee ID
        const date = new Date().toISOString().split("T")[0].replace(/-/g, "");
        const phoneLast4 = phone.slice(-4);
        const randomNum = Math.floor(100000 + Math.random() * 900000);
        const employeeId = `EMP-${date}-${phoneLast4}-${randomNum}`;

        // ✅ Generate OTP
        const otp = generateOTP();
        //console.log(otp);

        // ✅ Create new user
        const newUser = new User({
            fname,
            lname,
            email,
            password: hashedPassword,
            phone,
            otp,
            employeeId,
            address: address || {},
            skills: skills || [],
            roles: employeeRole,
            departments: employeeDept, // default empty
        });

        await newUser.save();
        //console.log(otp, "OTP Generated.");
        await sendOtpEmail({ email, otp, fname });

        // // ✅ Populate role before sending response
        // const populatedUser = await User.findById(newUser._id)
        // .populate("roles") // make sure field name matches schema
        // .populate("departments"); // optional, if you want empty array populated too


        const userObj = newUser.toObject();
        delete userObj.password;

        return send(res, 201, true, 'Employee created successfully. Please check you email and verify, the verification otp has been sent to you email address.', { user: newUser });

    } catch (error) {
        return sendServerError(res, error);
    }
}

export const verifyOTP = async (req, res, next) => {
    try {
        const { email, otp } = req.body;
        const user = await User.findOne({ email });

        if (!user) {
            // return sendResponse(res, 404, false, "User not found.");
            return send(res, 404, false, 'User not found.', null);
        }
        if (user.otp !== otp) {
            //return sendResponse(res, 400, false, "Invalid OTP.");
            return send(res, 400, false, 'Invalid OTP.', null);
        }
        user.isVerified = true;
        user.otp = null;
        await user.save();

        //return sendResponse(res, 200, true, "OTP verified successfully.");
        return send(res, 200, true, 'OTP verified successfully.', null);

    } catch (error) {
        console.error("Error verifying OTP:", error);
        return sendServerError(res, error);
    }
};

export const updateUserSkills = async (req, res) =>{
    try {

        const {userId} = req.params;
        const {skills} = req.body;

         if (!Array.isArray(skills)) {
            return send(res, 400, false, 'Skills must be an array.', null);
        }
        
         const updatedUser = await User.findByIdAndUpdate(
            userId,
            { $set: { skills: skills } },
            { new: true }
        ).select('-password');

         if (!updatedUser) {
            return send(res, 404, false, 'User not found.', null);
        }

        return send(res, 200, true, 'Skills updated successfully.', { user: updatedUser });

    } catch (error) {
        return sendServerError(res, error);
    }
}

export const loginEmployee = async (req, res, next) => {
    try {
        const { email, password } = req.body;

        // Basic validations
        if (!email || String(email).trim() === '') {
            return send(res, 400, false, 'Email is required.', null);
        }
        if (!password || String(password).trim() === '') {
            return send(res, 400, false, 'Password is required.', null);
        }

        // Find user by email
        const user = await User.findOne({ email: String(email).toLowerCase().trim() })
            .select('+password')
            .populate('roles')
            .populate('departments');

        if (!user) {
            return send(res, 401, false, 'Invalid email or password.', null);
        }

        // Check if user is verified
        if (!user.isVerified) {
            return send(res, 403, false, 'User email not verified. Please verify your email first.', null);
        }

        // Check if user is active
        if (!user.isActive) {
            return send(res, 403, false, 'User account is inactive. Contact administrator.', null);
        }

        // Compare passwords
        const isPasswordValid = await bcrypt.compare(password, user.password);
        if (!isPasswordValid) {
            return send(res, 401, false, 'Invalid email or password.', null);
        }

        // // Generate tokens
        // const roleIds = user.roles ? user.roles.map(r => r._id) : [];
        // const accessToken = generateAccessToken(user._id, roleIds);
        // const refreshToken = generateRefreshToken(user._id);

        // // Set HTTP-only cookies
        // res.cookie('accessToken', accessToken, {
        //     httpOnly: true,
        //     secure: process.env.NODE_ENV === 'production',
        //     sameSite: 'lax', // Changed from 'strict' to 'lax' for better compatibility
        //     maxAge: 15 * 60 * 1000, // 15 minutes
        // });

        // res.cookie('refreshToken', refreshToken, {
        //     httpOnly: true,
        //     secure: process.env.NODE_ENV === 'production',
        //     sameSite: 'lax', // Changed from 'strict' to 'lax'
        //     maxAge: 7 * 24 * 60 * 60 * 1000, // 7 days
        // });

        // // Remove password from response
        // const userObj = user.toObject();
        // delete userObj.password;

        // // Return tokens in response body as well
        // return send(res, 200, true, 'Login successful.', { 
        //     user: userObj,
        //     accessToken: accessToken,
        //     refreshToken: refreshToken
        // });

            // Generate tokens
            const roleIds = user.roles ? user.roles.map(r => r._id) : [];
            const accessToken = generateAccessToken(user._id, roleIds);
            const refreshToken = generateRefreshToken(user._id);

            // Persist refresh token (for revocation)
            await RefreshToken.create({
            userId: user._id,
            token: refreshToken,
            userAgent: req.get('User-Agent') || '',
            ip: req.ip,
            expiresAt: new Date(Date.now() + (parseDurationMs(process.env.REFRESH_TOKEN_EXPIRY || '7d')))
            });

            // Set cookies (secure toggled by NODE_ENV)
            const secureFlag = process.env.NODE_ENV === 'production';
            res.cookie('accessToken', accessToken, { httpOnly: true, secure: secureFlag, sameSite: 'lax', maxAge: parseDurationMs(process.env.ACCESS_TOKEN_EXPIRY || '15m') });
            res.cookie('refreshToken', refreshToken, { httpOnly: true, secure: secureFlag, sameSite: 'lax', maxAge: parseDurationMs(process.env.REFRESH_TOKEN_EXPIRY || '7d') });

            const userObj = user.toObject();
            delete userObj.password;
            return send(res, 200, true, 'Login successful.', { user: userObj, accessToken });
        
    } catch (error) {
        console.error('Error during login:', error);
        return sendServerError(res, error);
    }
};

export const refreshAccessToken = async (req, res, next) => {
    try {
        const refreshToken = req.cookies?.refreshToken;
        //console.log(refreshToken);

        if (!refreshToken) {
            return send(res, 401, false, 'Refresh token not found.', null);
        }

        // Verify refresh token
        const decoded = verifyRefreshToken(refreshToken);
        if (!decoded) {
            return send(res, 401, false, 'Invalid or expired refresh token.', null);
        }

        // Fetch user and roles
        const user = await User.findById(decoded.userId).populate('roles');
        if (!user) {
            return send(res, 404, false, 'User not found.', null);
        }

        // Generate new access token
        const roleIds = user.roles ? user.roles.map(r => r._id) : [];
        const newAccessToken = generateAccessToken(user._id, roleIds);

        // Inside refreshAccessToken function
        res.cookie('accessToken', newAccessToken, {
            httpOnly: true,
            secure: process.env.NODE_ENV === 'production', // Automatically set based on environment
            sameSite: 'strict',
            maxAge: 15 * 60 * 1000,
        });

        return send(res, 200, true, 'Access token refreshed successfully.', { 
            accessToken: newAccessToken 
        });
    } catch (error) {
        console.error('Error refreshing token:', error);
        return sendServerError(res, error);
    }
};

export const sendEmailToResetPassword = async (req, res) => {
  try {
    const { email } = req.body;
    if (!email || String(email).trim() === '') {
      return send(res, 400, false, 'Email is required.', null);
    }

    const user = await User.findOne({ email: { $regex: '^' + email + '$', $options: 'i' } });
    if (!user) return send(res, 404, false, 'Email not found.', null);

    const token = jwt.sign(
      { userId: user._id, email: user.email },
      process.env.JWT_SECRET_KEY,
      { expiresIn: process.env.RESET_PASSWORD_EXPIRY || '1h' }
    );

    // persist token (so we can invalidate/verify it)
    await UserToken.create({ userId: user._id, token, expiresAt: new Date(Date.now() + (60 * 60 * 1000)) });

    // ensure sendPasswordResetEmail exists and accepts these args
    await sendPasswordResetEmail({ email: user.email, name: user.fname || user.name || '', token });

    return send(res, 200, true, 'Password reset email sent successfully.', null);
  } catch (err) {
    return sendServerError(res, err);
  }
};

export const resetPassword = async (req, res) => {
  try {
    const { token, password } = req.body;
    if (!token || !String(token).trim()) return send(res, 400, false, 'Token is required.', null);
    if (!password || String(password).length < 6) return send(res, 400, false, 'Password must be at least 6 characters.', null);

    // Check token record
    const tokenDoc = await UserToken.findOne({ token });
    if (!tokenDoc) return send(res, 400, false, 'Invalid or expired reset token.', null);

    let decoded;
    try {
      decoded = jwt.verify(token, process.env.JWT_SECRET_KEY);
    } catch (err) {
      // remove token record if expired/invalid
      await UserToken.deleteOne({ _id: tokenDoc._id }).catch(() => {});
      return send(res, 400, false, 'Reset link is expired or invalid.', null);
    }

    const user = await User.findOne({ _id: decoded.userId });
    if (!user) return send(res, 404, false, 'User not found.', null);

    user.password = await bcrypt.hash(password, 10);
    await user.save();

    // invalidate token after use
    await UserToken.deleteOne({ _id: tokenDoc._id }).catch(() => {});

    return send(res, 200, true, 'Password reset successfully.', null);
  } catch (error) {
    return sendServerError(res, error);
  }
};