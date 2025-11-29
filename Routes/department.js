import express from "express";
import { createDepartment, deleteDept, getAllDepts, getDeptById, updateDept } from "../Controllers/departmentController.js";

const router = express.Router();

router.post('/create', createDepartment);
router.get('/departments', getAllDepts);
router.get('/department/:id', getDeptById);
router.put('/update/:id', updateDept);
router.delete('/delete/:id', deleteDept);
export default router;