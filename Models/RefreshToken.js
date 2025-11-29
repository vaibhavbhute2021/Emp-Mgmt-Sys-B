import mongoose from "mongoose";
import User from "./User.js";

const RefreshTokenSchema = new mongoose.Schema({

    userId : {
        type : mongoose.Schema.Types.ObjectId,
        ref : User,
        required : true
    },

    token : {
        type : String,
        required : true,
        index : true
    },

    userAgent:{
        type : String
    },
    ip:{
        type:String
    },
    expiresAt:{
        type:Date
    },
    revokeAt :{
        type:Date, 
        default:null
    }
},
{timestamps : true}
);

export default mongoose.model('RefreshToken', RefreshTokenSchema);