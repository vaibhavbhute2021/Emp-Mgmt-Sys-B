import { verifyAccessToken } from '../Utils/jwt.helper.js';
import { send } from '../Helper/responceHelper.js';

export const authMiddleware = (req, res, next) => {
    try {
        // Get token from cookies or Authorization header
        const tokenFromCookie = req.cookies?.accessToken;
        const tokenFromHeader = req.headers.authorization?.split(' ')[1];
        const token = tokenFromCookie || tokenFromHeader;

        // console.log('Token from cookie:', tokenFromCookie);
        // console.log('Token from header:', tokenFromHeader);
        // console.log('Final token:', token);

        if (!token) {
            return send(res, 401, false, 'No token provided. Authorization required.', null);
        }

        // Verify token
        const decoded = verifyAccessToken(token);
        if (!decoded) {
            return send(res, 401, false, 'Invalid or expired token.', null);
        }

        // Attach user info to request
        req.user = decoded;
        next();
    } catch (error) {
        console.error('Auth middleware error:', error);
        return send(res, 401, false, 'Authentication failed.', null);
    }
};

export default authMiddleware;