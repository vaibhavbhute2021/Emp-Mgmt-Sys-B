// ...existing code...
import Role from '../Models/Role.js';
import { send, sendServerError } from '../Helper/responceHelper.js';
import mongoose from 'mongoose';

// Create Role Controller.
export const createRole = async (req, res, next) => {
  try {
    const rawRole = req.body?.role;
    if (!rawRole || rawRole.trim() === '') {
      return send(res, 400, false, 'Role is required and cannot be empty.', null);
    }

    const roleUpper = rawRole.trim().toUpperCase();

    const existing = await Role.findOne({ role: roleUpper });
    if (existing) {
      return send(res, 409, false, 'Role already exists.', { role: existing });
    }

    const newRole = new Role({ ...req.body, role: roleUpper });
    await newRole.save();

    return send(res, 201, true, 'Role created successfully.', { role: newRole });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// Get all roles
export const getAllRoles = async (req, res, next) => {
  try {
    const roles = await Role.find({});
    return send(res, 200, true, roles.length ? 'Roles fetched successfully.' : 'No roles available.', { roles });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// Get role by ID
export const getRoleById = async (req, res, next) => {
  try {
    const roleId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(roleId)) {
      return send(res, 400, false, 'Invalid role id.', null);
    }

    const role = await Role.findById(roleId);
    if (!role) {
      return send(res, 404, false, 'Role not found.', null);
    }

    return send(res, 200, true, 'Role fetched successfully.', { role });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// Update role
export const updateRole = async (req, res, next) => {
  try {
    const roleId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(roleId)) {
      return send(res, 400, false, 'Invalid role id.', null);
    }

    const roleDoc = await Role.findById(roleId);
    if (!roleDoc) {
      return send(res, 404, false, 'Role not found.', null);
    }

    // Normalize role field if provided
    if (req.body?.role !== undefined) {
      const newRoleVal = String(req.body.role || '').trim();
      if (newRoleVal === '') {
        return send(res, 400, false, 'Role cannot be empty.', null);
      }
      const newRoleUpper = newRoleVal.toUpperCase();
      // check duplicate excluding this doc
      const conflict = await Role.findOne({ role: newRoleUpper, _id: { $ne: roleId } });
      if (conflict) {
        return send(res, 409, false, 'Another role with this name already exists.', { role: conflict });
      }
      req.body.role = newRoleUpper;
    }

    const updated = await Role.findByIdAndUpdate(roleId, { $set: req.body }, { new: true });
    return send(res, 200, true, 'Role updated successfully.', { role: updated });
  } catch (error) {
    return sendServerError(res, error);
  }
};

// Delete role
export const deleteRole = async (req, res, next) => {
  try {
    const roleId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(roleId)) {
      return send(res, 400, false, 'Invalid role id.', null);
    }

    const role = await Role.findById(roleId);
    if (!role) {
      return send(res, 404, false, 'Role not found.', null);
    }

    await Role.findByIdAndDelete(roleId);
    return send(res, 200, true, 'Role deleted successfully.', { id: roleId });
  } catch (error) {
    return sendServerError(res, error);
  }
};
// ...existing code...