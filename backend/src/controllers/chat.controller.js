import { generateStreamToken } from "../lib/stream.js"


export async function getStreamToken(req,res) {
    try{
        const token = generateStreamToken(req.user._id);
        res.status(200).json({token})
    }catch(error){
        console.log("Error while getting stream token",error.message)
        res.status(500).send({message:"Error while getting stream token",error: error.messag})
    }
}