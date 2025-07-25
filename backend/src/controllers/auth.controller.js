import User from '../models/User.js';
import jwt from 'jsonwebtoken';
export async function signup(req,res){
    const{fullname,email,password} =req.body; 
    try{
        if(!email || !fullname || !password){
            return res.status(400).json({message:"All field are required"});
        }
        if(typeof password !== 'string' || password.trim().length < 6){
            return res.status(400).json({message:"Password must be at least 6 characters"})
        }
        const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

        if (!emailRegex.test(email)) {
        return res.status(400).json({ message: "Invalid email format" });
        }
        const existingUser = await User.findOne({email});
        if(existingUser){
            return res.status(400).json({message:"Email already existed please use a different email"});
        }

        const idx = Math.floor(Math.random()*100)+1;
        const randomAvator = `https://avatar.iran.liara.run/public/${idx}.png`

        const newUser =    await User.create({
            fullname,
            email,
            password,
            profilePic:randomAvator
        })


        // ToDo : create a user in stream as well

        const token = jwt.sign({userId :newUser._id}, process.env.JWT_SECRET_KEY,{
            expiresIn:"7d"
        })
        res.cookie("jwt",token,{
            maxAge:7*24*60*60*1000,
            httpOnly :true, // prevent js access
            sameSite:"strict",
            secure :process.env.NODE_ENV==="production"

        })

        res.status(201).json({success:true,user:newUser})
    }catch(error){
        console.log("Error in signup controller ",error.message);
        return res.status(500).json({message:"Internal error"})

    }
}
export async function login(req,res){
    res.send("login router")
}
export function logout(req,res){
    res.send("logout router")
}