import mongoose from 'mongoose';

const RoleSchema = mongoose.Schema(
    {
        role:{
            type:String,
            required: false
        }
    },
    {
        timestamps:true
    }
);

export default mongoose.model("Role",RoleSchema);