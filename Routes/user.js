import express from "express";
import { createEmployee, loginEmployee, refreshAccessToken, resetPassword, sendEmailToResetPassword, updateUserSkills, verifyOTP } from "../Controllers/userController.js";
import authMiddleware from "../Middlewares/auth.middleware.js";
import { assignRolesToUser, getAllEmployees, getEmployeeById, logoutEmployee, searchEmployees } from "../Controllers/userManagementController.js";
import { adminUpdateUserProfile, getUserProfile, updateUserProfile } from "../Controllers/userProfileController.js";
import authorize from "../Middlewares/roleAuth.middleware.js";

const router = express.Router();

router.post('/create', createEmployee);
router.post('/verify-otp', verifyOTP);
router.patch('/:userId/skills',authMiddleware, updateUserSkills);
router.post('/login', loginEmployee);
router.post('/refresh-token', refreshAccessToken);
router.post('/send-reset-password', sendEmailToResetPassword);
router.post('/reset-password', resetPassword);


// Protected routes - All authenticated users can access
router.get('/all', authMiddleware, getAllEmployees);
router.get('/:userId', authMiddleware, getEmployeeById);
router.post('/search', authMiddleware, searchEmployees);
router.get('/profile/me', authMiddleware, getUserProfile);
router.patch('/profile/update', authMiddleware, updateUserProfile);
router.patch('/:userId/skills', authMiddleware, updateUserSkills);

// Logout (authenticated)
router.post('/logout', authMiddleware, logoutEmployee);

// Admin only routes
router.patch('/:userId/profile', authMiddleware, authorize(['ADMIN']), adminUpdateUserProfile);
router.post('/:userId/assign-roles', authMiddleware, authorize(['ADMIN']), assignRolesToUser);

export default router;