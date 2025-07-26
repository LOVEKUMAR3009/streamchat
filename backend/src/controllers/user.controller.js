import express from 'express';

import User from '../models/User.js';
import FriendRequest from '../models/FriendRequest.js';
export async function getRecommendedUsers(req,res){
    try{
        const currentUserId = req.user._id;
        const currentUser = req.user;
        const recommendedUsers = await User.find({
            $and:[
                { _id: { $ne: currentUserId } },
                { _id: { $nin: currentUser.freinds } },
                {isOnboarded:true}
            ]
        })
        res.status(201).json(recommendedUsers);
    }catch(error){
        console.log("Error while fetching the recommended User",error.message)
        return res.status(500).json({message: 'Internal server Error'});
    }
    
}

export async function getFriends (req,res){
    try{
        const currentUserId = req.user._id;
        const user = await User.findById(currentUserId)
        .select("friends")
        .populate("friends","fullname","nativeLanguage","learningLanguage");
        res.status(201).json(user.friends);
    }catch(error){
        console.log("Error while fetching the friends ",error.message)
        return res.status(500).json({message: 'Internal server Error'});
    }

}


export async function sendFriendRequest(req,res){
    try{
        const myId = req.user._id;
        const {id} = req.params;
        // prevent sending friend request to yourself
        if(myId.equals(id)){
            return res.status(400).json({message: 'You cannot send friend request to yourself'})
        }
        // check if the recipient exist

        const recipient = await User.findById(id);
        if(!recipient){
            return res.status(404).json({message: 'Recipient not found'})
        }
        // check if user is already friend
        if(recipient.friends.includes(myId)){
            return res.status(400).json({message: 'You are already friends with this user'})
        }

        const existingRequest = await FriendRequest.findOne({
            $or : [
                {sender:myId ,recipient:id},
                {sender:id ,recipient:myId}
            ]
        })

        if(existingRequest){
            return res
            .status(400)
            .json({message: 'eihter you or the recipient has already sent a friend request'})
        }

        const friendRequest = FriendRequest.create({
            sender:myId,
            recipient:id,
        })
        res.status(201).json(friendRequest)

    }catch(error){
        console.log("Error while sending the friend request ",error.message)
        return res.status(500).json({message: 'Internal server Error'});
    }
}



export async function acceptFriendRequest(req,res){
    try{
        const {id} = req.params;
        const friendRequest = await FriendRequest.findById(id);
        if(!friendRequest){
            return res.status(404).json({message: 'Friend request not found'})
        }
        if(!friendRequest.sender.equals(id)){
            return res.status(403).json({message:"you are not authorized to accept this request"})
        }

        friendRequest.status = "accepted";
        await friendRequest.save();


        // add both user to each other friend list
        // add in the sender friend list
        await  User.findByIdAndUpdate(friendRequest.sender,{
            $addToSet: {friends: friendRequest.recipient }
        })


          // add in the reciever friend list
        await  User.findByIdAndUpdate(id,{
            $addToSet: {friends: friendRequest.sender }
        })

        res.status(200).json({message:"friend requested accepted"})
    }catch(error){
        console.log("Error while accepting the friend request ",error.message)
        return res.status(500).json({message: 'Internal server Error'});
    }
}



// getting the list of friend request
export async function getFriendRequest(req,res) {
    try{
        //  whenn the user got the request
        const incomingReqs = await FriendRequest.find({
            recipient:req.user._id,
            status: "pending"
        }).populate("sender","fullname","profilePic","nativeLanguage","learningLanguage");

        // when user send the request
        const acceptedRequest = await FriendRequest.find({
            sender:req.user._id,
            status: "accepted"
        }).populate("recipient","fullname","profilePic")
        res.status(200).json({incomingReqs,acceptedRequest})
    }catch{
        console.log("Error while getting the friend request ",error.message)
        return res.status(500).json({message: 'Internal server Error'});
    }
}



export async function getOutgoingFriendRequest(req,res) {
    try{
        const outgoingReqs = await FriendRequest.find({
            sender:req.user._id,
            status: "pending"
            }).populate("recipient","fullname","profilePic","nativeLanguage","learningLanguage");
        res.status(200).json(outgoingReqs)
    }
    catch(error){
        console.log("Error while getting the outgoing friend request ",error.message)
        return res.status(500).json({message: 'Internal server Error'});
    }
}