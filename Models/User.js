
import mongoose, { Schema } from "mongoose";
import Role from "./Role.js";
import Department from "./Department.js";


const UserSchema = mongoose.Schema(
    {
        fname : {
            type:String,
            required:true
        },

        lname : {
            type:String,
            required:true
        },

        employeeId :{
            type : String,
            unique : true
        },

        email : {
            type:String,
            required:true,
            unique : true
        },

        password :{
            type : String,
            required : true,
        }, 

        phone:{
            type:String,
            required:true,
            unique : true
        },

        isActive : {
            type : Boolean,
            default : true,
        },

        otp : {
            type : String,
            required : false,
        },

        isVerified : {
            type : Boolean,
            default : false,
        },
        address: {
            street: { 
                type: String, 
                trim: true 
            },

            city: { 
                type: String, 
                trim: true 
            },
            
            state: { 
                type: String, 
                trim: true 
            },
            
            zip: { 
                type: String, 
                trim: true 
            },
            
            country: { 
                type: String, 
                trim: true 
            },
        },

        skills: {
            type: [String],
            default: [],
        },

        roles : 
            {
                type : [mongoose.Schema.Types.ObjectId],
                ref : Role
            },
        
        departments : 
            {
                type : [mongoose.Schema.Types.ObjectId],
                ref : Department
            },
        

        profilePic : {
            type : String,
            required : false,
            trim : true,
            default : 'https://cdn.pixabay.com/photo/2013/07/12/13/53/businessman-147505_1280.png'
        },

        

    }
)

export default mongoose.model("User",UserSchema);