// New file - add this
import { send } from '../Helper/responceHelper.js';
import Role from '../Models/Role.js';

export const authorize = (requiredRoles = []) => {
  return async (req, res, next) => {
    try {
      if (!req.user) {
        return send(res, 401, false, 'User not authenticated.', null);
      }

      const userRoleIds = req.user.roles || [];
      if (userRoleIds.length === 0) {
        return send(res, 403, false, 'User has no roles assigned.', null);
      }

      const userRoles = await Role.find({ _id: { $in: userRoleIds } });
      const userRoleNames = userRoles.map(r => String(r.role).toUpperCase());

      const hasRequiredRole = requiredRoles.some(role => 
        userRoleNames.includes(String(role).toUpperCase())
      );

      if (!hasRequiredRole) {
        return send(res, 403, false, `Access denied. Required roles: ${requiredRoles.join(', ')}`, null);
      }

      next();
    } catch (error) {
      console.error('Role authorization error:', error);
      return send(res, 500, false, 'Authorization check failed.', null);
    }
  };
};

export default authorize;