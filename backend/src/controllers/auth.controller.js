import User from '../models/User.js';
import jwt from 'jsonwebtoken';
import { upsertStreamUser } from '../lib/stream.js';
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
        try{
            await upsertStreamUser({
            id:newUser._id.toString(),
            name :newUser.fullname,
            image:newUser.profilePic || ""
        });
        console.log(`stream user created for ${newUser.fullname}`);
        }catch(error){
            console.log("Error while creating stream user",error);
        }

        // for safety we are not sending password in the respnse
        const userData = newUser.toObject();
        delete userData.password;
        const token = jwt.sign({userId :newUser._id}, process.env.JWT_SECRET_KEY,{
            expiresIn:"7d"
        })
        res.cookie("jwt",token,{
            maxAge:7*24*60*60*1000,
            httpOnly :true, // prevent js access
            sameSite:"strict",
            secure :process.env.NODE_ENV==="production"

        })

        return res.status(201).json({success:true,user:userData})
    }catch(error){
        console.log("Error in signup controller ",error.message);
        return res.status(500).json({message:"Internal error"})

    }
}
export async function login(req,res){
    try{
        const {email,password} = req.body;
        if(!email || !password){
            return res.status(400).json({message:"Please enter both email and password"})
        }
        const user  = await User.findOne({email});
        if(!user){
            return res.status(401).json({message:"Invalid email or password"})
        }

        const isPasswordCorrect = await  user.matchPassword(password);

        // for safety we are not sending password in the respnse
        const userData = user.toObject();
        delete userData.password;

        if(!isPasswordCorrect){
            return res.status(401).json({message:"Invalid email or password"})
        }

        // const {_id,fullname} = user;
        const token = jwt.sign({userId :user._id}, process.env.JWT_SECRET_KEY,{
            expiresIn:"7d"
        })
        res.cookie("jwt",token,{
            maxAge:7*24*60*60*1000,
            httpOnly :true, // prevent js access
            sameSite:"strict",
            secure :process.env.NODE_ENV==="production"

        })
        return res.status(201).json({success:true,user :userData }) // we should not directly send the user object , we should selectively send the data
    }catch(error){
        console.log("Error in login controller ",error.message);
        return res.status(500).json({message:"Internal error"})
    }
}
export function logout(req,res){
    res.clearCookie("jwt")
    return res.status(200).json({success:true,message:"logout successfully"})
}




// onboard function
export async function onboard(req,res){
    try{
        const userId  = req.user._id;
        const{fullname,bio,nativeLanguage,learningLanguage,location} = req.body

        if(!fullname || !bio || !nativeLanguage || !learningLanguage || !location){
            return res.status(400).json(
                {
                    message:"Please fill all the fields",
                    missingFields:[
                        fullname ? "" : "fullname",
                        bio ? "" : "bio",
                        nativeLanguage ? "" : "nativeLanguage",
                        learningLanguage ? "" : "learningLanguage",
                        location ? "" : "location",
                    ].filter(field => field !== "")
                })
        }

        const updatedUser = await User.findByIdAndUpdate(userId,
                {
                    ...req.body,
                    isOnboarded:true
                },
                {new :true}
        )

        if(!updatedUser){
            return res.status(404).json({message:"User not found"})
        }

        // we have to update the user in the stream as well 
        try{
             await upsertStreamUser({
            id:updatedUser._id.toString(),
            name:updatedUser.fullname,
            image:updatedUser.profilePic|| "",
        })
        console.log(`Stream user updated after onboarding for ${updatedUser.fullname}`) 
        }catch(error){
            console.log("Error while updating user during onboarding",error.message)
        }
       
        res.status(200).json({success:true, user:updatedUser})
    }catch{
        console.log("onboarding error",error)
        return res.status(500).json({message:"Internal server error"})
    }
}