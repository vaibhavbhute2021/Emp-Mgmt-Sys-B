import User from '../Models/User.js';
import { send, sendServerError } from '../Helper/responceHelper.js';
import mongoose from 'mongoose';

// Get user's own profile
export const getUserProfile = async (req, res, next) => {
  try {
    const userId = req.user?.userId;

    if (!userId) {
      return send(res, 401, false, 'User not authenticated.', null);
    }

    const user = await User.findById(userId)
      .populate('roles', 'role')
      .populate('departments', 'department')
      .select('-password');

    if (!user) {
      return send(res, 404, false, 'User profile not found.', null);
    }

    return send(res, 200, true, 'Profile retrieved successfully.', { user });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// Update user's own profile
export const updateUserProfile = async (req, res, next) => {
  try {
    const userId = req.user?.userId;
    const { fname, lname, phone, address, skills, profilePic } = req.body;

    if (!userId) {
      return send(res, 401, false, 'User not authenticated.', null);
    }

    // Allowed fields to update
    const allowedUpdates = { fname, lname, phone, address, skills, profilePic };
    const updateData = {};

    Object.keys(allowedUpdates).forEach(key => {
      if (allowedUpdates[key] !== undefined) {
        updateData[key] = allowedUpdates[key];
      }
    });

    // Validation
    if (fname && String(fname).trim() === '') {
      return send(res, 400, false, 'First name cannot be empty.', null);
    }
    if (lname && String(lname).trim() === '') {
      return send(res, 400, false, 'Last name cannot be empty.', null);
    }
    if (phone && (await User.findOne({ phone, _id: { $ne: userId } }))) {
      return send(res, 409, false, 'Phone number already in use.', null);
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true }
    ).populate('roles', 'role')
      .populate('departments', 'department')
      .select('-password');

    return send(res, 200, true, 'Profile updated successfully.', { user: updatedUser });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// Admin: Update any user's profile
export const adminUpdateUserProfile = async (req, res, next) => {
  try {
    const { userId } = req.params;
    const { fname, lname, phone, address, skills, profilePic, isActive } = req.body;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return send(res, 400, false, 'Invalid user ID.', null);
    }

    const allowedUpdates = { fname, lname, phone, address, skills, profilePic, isActive };
    const updateData = {};

    Object.keys(allowedUpdates).forEach(key => {
      if (allowedUpdates[key] !== undefined) {
        updateData[key] = allowedUpdates[key];
      }
    });

    if (phone && (await User.findOne({ phone, _id: { $ne: userId } }))) {
      return send(res, 409, false, 'Phone number already in use.', null);
    }

    const updatedUser = await User.findByIdAndUpdate(
      userId,
      { $set: updateData },
      { new: true }
    ).populate('roles', 'role')
      .populate('departments', 'department')
      .select('-password');

    if (!updatedUser) {
      return send(res, 404, false, 'User not found.', null);
    }

    return send(res, 200, true, 'User profile updated successfully.', { user: updatedUser });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export default {
  getUserProfile,
  updateUserProfile,
  adminUpdateUserProfile
};