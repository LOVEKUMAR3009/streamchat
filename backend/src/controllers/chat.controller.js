

export async function getStreamToken(req,res) {
    try{

        

    }catch(error){
        console.log("Error while getting stream token",error.message)
        res.status(500).send({message:"Error while getting stream token",error: error.messag})
    }
}