import Department from "../Models/Department.js";
import { send, sendServerError } from '../Helper/responceHelper.js';
import mongoose from "mongoose";

export const createDepartment = async(req, res, next) =>{
    try {

        const rawDept = req.body?.department;
        if(!rawDept || rawDept.trim() === ''){
            return send(res, 400, false, 'Department is required and cannot be empty.', null);
        }

        const deptUpper = rawDept.trim().toUpperCase();

        const existing = await Department.findOne({ department: deptUpper });
            if (existing) {
              return send(res, 409, false, 'Department already exists.', { department: existing });
            }
        
        const newDept = new Department({ ...req.body, department: deptUpper });
            await newDept.save();

         return send(res, 201, true, 'Department created successfully.', { department: newDept });
        
    } catch (error) {
        return sendServerError(res, error);
    }
}

// Get all depts
export const getAllDepts = async (req, res, next) => {
  try {
    const depts = await Department.find({});
    return send(res, 200, true, depts.length ? 'Departments fetched successfully.' : 'No roles available.', { depts });
  } catch (error) {
    return sendServerError(res, error);
  }
};


export const getDeptById = async (req, res, next) => {
  try {
    const deptId = req.params.id;
    if (!mongoose.Types.ObjectId.isValid(deptId)) {
      return send(res, 400, false, 'Invalid department id.', null);
    }

    const dept = await Department.findById(deptId);
    if (!dept) {
      return send(res, 404, false, 'Department not found.', null);
    }

    return send(res, 200, true, 'Department fetched successfully.', { dept });
  } catch (error) {
    return sendServerError(res, error);
  }
};


export const updateDept = async(req, res, next) => {
    try {

        const deptId = req.params.id;
            if (!mongoose.Types.ObjectId.isValid(deptId)) {
              return send(res, 400, false, 'Invalid department id.', null);
            }

        const deptDoc = await Department.findById(deptId);
            if (!deptDoc) {
                return send(res, 404, false, 'Department not found.', null);
            }

        if(req.body?.department !== undefined){

            const newDeptVal = String(req.body.department || '').trim();
            if(newDeptVal === ''){
                return send(res, 400, false, 'Department cannot be empty.', null);
            }

              const newDeptUpper = newDeptVal.toUpperCase();
                  // check duplicate excluding this doc
                  const conflict = await Department.findOne({ department: newDeptUpper, _id: { $ne: deptId } });
                  if (conflict) {
                    return send(res, 409, false, 'Another department with this name already exists.', { department: conflict });
                  }
                  req.body.department = newDeptUpper;
        }    

        const updated = await Department.findByIdAndUpdate(deptId, { $set: req.body }, { new: true });
        return send(res, 200, true, 'Department updated successfully.', { department: updated });
        
    } catch (error) {
         return sendServerError(res, error);
    }
}


export const deleteDept = async(req, res, next) => {
    try {

        const deptId = req.params.id;
        if (!mongoose.Types.ObjectId.isValid(deptId)) {
            return send(res, 400, false, 'Invalid dept id.', null);
        }

         const dept = await Department.findById(deptId);
        if (!dept) {
            return send(res, 404, false, 'Department not found.', null);
        }

        await Department.findByIdAndDelete(deptId);
        return send(res, 200, true, 'Department deleted successfully.', { id: deptId });
        
    } catch (error) {
        return sendServerError(res, error);
    }
}
