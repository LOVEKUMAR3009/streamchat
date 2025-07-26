import {StreamChat} from 'stream-chat';
import "dotenv/config"

const apikey = process.env.STEAM_API_KEY
const apiSecret = process.env.STEAM_API_SECRET

if(!apikey || !apiSecret) {
    console.error('Please set STEAM_API_KEY and STEAM_API_SECRET environment variables')
}

const streamClient = StreamChat.getInstance(apikey,apiSecret);


export const upsertStreamUser = async(userData)=>{
    try{
        // upsert method will create a new user if the user does not exist and update the user if the user exists
        await streamClient.upsertUser(userData)
        return userData;
    }catch(error){
        console.log("error while upserting user",error);
    }
};


// do it later
export const generateStreamToken = (userId)=>{
    try{
        // ensure user id is a string
        const userIdString = userId.toString();
        // generate a token for the user
        const token = streamClient.createToken(userIdString);
    }catch(error){
        console.log("Error while generating stream token",error);
        res.status(500).json({message:"Internal server error"})
    }
}