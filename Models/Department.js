import mongoose from "mongoose";

const DepartmentSchema = mongoose.Schema(

    {
        department:{
            type:String,
            required:true,
            unique: true,
            uppercase: true,
            trim: true
        },

        description:{
            type: String,
            trim: true
        },
        
        isActive:{
            type:Boolean,
            default:true
        }
    },

    {
        timestamps:true
    }
);

export default mongoose.model("Department", DepartmentSchema);