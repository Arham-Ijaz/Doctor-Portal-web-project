import mongoose from "mongoose";
const userSchema=new mongoose.Schema(
    {
        name:{
            type: String,
            required: true
        },
        email:{
            type:String,
            required: true,
        },
        password:{
            type:String,
            required:true
        },
        phone:{
            type:String,
            required:true
        },
        specialization:{
            type:String,
            required:true
        },
        qualifications:{
            type:String,
            required:true
        },
        clinicAddress:{
            type:String,
            required:true
        },
        experience:{
            type:String,
            required:true
        },
        role:{
            type:String,
            enum:["doctor","admin"],
            default:"doctor"
        },
        createAt:{
            type: Date,
            default: Date.now
        }
    }
);
const User=mongoose.model("User",userSchema);
export default User;
