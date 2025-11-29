import User from '../Models/User.js';
import { send, sendServerError } from '../Helper/responceHelper.js';
import Role from '../Models/Role.js';
import RefreshToken from '../Models/RefreshToken.js';
import mongoose from 'mongoose';

// Get all employees
export const getAllEmployees = async (req, res, next) => {
  try {
    const { page = 1, limit = 10, sortBy = 'createdAt', order = 'desc' } = req.query;

    const skip = (page - 1) * limit;
    const sortOrder = order === 'asc' ? 1 : -1;

    const employees = await User.find()
      .populate('roles', 'role')
      .populate('departments', 'department')
      .sort({ [sortBy]: sortOrder })
      .skip(skip)
      .limit(parseInt(limit))
      .select('-password');

    const total = await User.countDocuments();

    return send(res, 200, true, 'Employees retrieved successfully.', {
      employees,
      pagination: {
        total,
        page: parseInt(page),
        limit: parseInt(limit),
        pages: Math.ceil(total / limit)
      }
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// Get employee by ID
export const getEmployeeById = async (req, res, next) => {
  try {
    const { userId } = req.params;

    if (!mongoose.Types.ObjectId.isValid(userId)) {
      return send(res, 400, false, 'Invalid user ID.', null);
    }

    const employee = await User.findById(userId)
      .populate('roles', 'role')
      .populate('departments', 'department')
      .select('-password');

    if (!employee) {
      return send(res, 404, false, 'Employee not found.', null);
    }

    return send(res, 200, true, 'Employee retrieved successfully.', { employee });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// Search employees
export const searchEmployees = async (req, res, next) => {
  try {
    const { query, department, role, isActive } = req.query;

    if (!query || String(query).trim() === '') {
      return send(res, 400, false, 'Search query is required.', null);
    }

    // Build search filter
    const filters = {
      $or: [
        { fname: { $regex: query, $options: 'i' } },
        { lname: { $regex: query, $options: 'i' } },
        { email: { $regex: query, $options: 'i' } },
        { employeeId: { $regex: query, $options: 'i' } },
        { phone: { $regex: query, $options: 'i' } }
      ]
    };

    // Add optional filters
    if (department && mongoose.Types.ObjectId.isValid(department)) {
      filters.departments = mongoose.Types.ObjectId(department);
    }

    if (role && mongoose.Types.ObjectId.isValid(role)) {
      filters.roles = mongoose.Types.ObjectId(role);
    }

    if (isActive !== undefined) {
      filters.isActive = isActive === 'true';
    }

    const employees = await User.find(filters)
      .populate('roles', 'role')
      .populate('departments', 'department')
      .select('-password')
      .limit(20);

    return send(res, 200, true, 'Search results retrieved successfully.', { 
      count: employees.length,
      employees 
    });
  } catch (error) {
    return sendServerError(res, error);
  }
};

export const assignRolesToUser = async (req, res) => {
    try {
        const { userId } = req.params;
        const { roles } = req.body;

        // Validate userId
        if (!userId || !mongoose.Types.ObjectId.isValid(userId)) {
            return send(res, 400, false, 'Invalid user ID.', null);
        }

        // Validate roles
        if (!roles || !Array.isArray(roles) || roles.length === 0) {
            return send(res, 400, false, 'Roles array is required.', null);
        }

        // Find the user
        const user = await User.findById(userId);
        if (!user) {
            return send(res, 404, false, 'User not found.', null);
        }

        // Ensure EMPLOYEE role exists and is always included
        const empRole = await Role.findOne({ role: 'EMPLOYEE' });
        const roleSet = new Set(user.roles ? user.roles.map(r => String(r)) : []);
        if (empRole) roleSet.add(String(empRole._id)); // Always keep EMPLOYEE role

        // Resolve provided roles (accept id or role name)
        for (const r of roles) {
            if (!r) continue;
            if (mongoose.Types.ObjectId.isValid(String(r))) {
                roleSet.add(String(r)); // Add role by ID
            } else {
                const roleDoc = await Role.findOne({ role: String(r).trim().toUpperCase() });
                if (roleDoc) roleSet.add(String(roleDoc._id)); // Add role by name
            }
        }

        // Update user roles
        user.roles = Array.from(roleSet);
        await user.save();

        // Populate roles for response
        const updatedUser = await User.findById(userId).populate('roles', 'role').select('-password');
        return send(res, 200, true, 'Roles assigned successfully.', { user: updatedUser });
    } catch (error) {
        console.error('Error assigning roles:', error);
        return sendServerError(res, error);
    }
};

// Logout: revoke refresh token and clear cookies
export const logoutEmployee = async (req, res) => {
  try {
    const token = req.cookies?.refreshToken || req.headers.authorization?.split(' ')[1];
    if (token) {
      // mark revoked or delete
      await RefreshToken.findOneAndUpdate({ token }, { revokedAt: new Date() }).exec();
    }

    // clear cookies (configure sameSite/secure if needed)
    res.clearCookie('accessToken');
    res.clearCookie('refreshToken');

    return send(res, 200, true, 'Logged out successfully.', null);
  } catch (error) {
    return sendServerError(res, error);
  }
};





export default {
  getAllEmployees,
  getEmployeeById,
  searchEmployees,
  assignRolesToUser, 
  logoutEmployee
};