import mongoose from "mongoose";


const schema = new mongoose.Schema({
    name:{
        type: String,
        required: true,
    },
    email:{
        type: String,
        required: true,
        unique: true,
    },
    password:{
        type: String,
        required: true,
    },
    role:{
        type: String,
        default: "user",
    },
    mainrole:{
        type: String,
        default: "user",
    },
    // Profile image URL (optional)
    avatar: {
        type: String,
        default: null,
    },

    subscription:[
        {
        type: mongoose.Schema.Types.ObjectId,
        ref: "Courses",
        }
    ],
},{
    timestamps: true,
});


export const user = mongoose.model("user", schema);