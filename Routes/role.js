import express from 'express';
import { createRole, deleteRole, getAllRoles, getRoleById, updateRole } from '../Controllers/roleController.js';


const router = express.Router();

router.post('/create', createRole);
router.put('/update/:id', updateRole);
router.get('/roles', getAllRoles);
router.delete('/delete/:id', deleteRole);
router.get('/role/:id', getRoleById);

export default router;