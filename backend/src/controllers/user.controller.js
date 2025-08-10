import express from "express";

import User from "../models/User.js";
import FriendRequest from "../models/FriendRequest.js";
export async function getRecommendedUsers(req, res) {
  try {
    const currentUserId = req.user._id;
    const currentUser = req.user;
    const recommendedUsers = await User.find({
      $and: [
        { _id: { $ne: currentUserId } },
        { _id: { $nin: currentUser.friends } },
        { isOnboarded: true },
      ],
    });
    res.status(201).json(recommendedUsers);
  } catch (error) {
    console.log("Error while fetching the recommended User", error.message);
    return res.status(500).json({ message: "Internal server Error" });
  }
}

export async function getFriends(req, res) {
  try {
    const currentUserId = req.user._id;
    const user = await User.findById(currentUserId)
      .select("friends")
      .populate(
        "friends",
        "fullname nativeLanguage learningLanguage profilePic"
      );

    res.status(201).json(user.friends || []);
  } catch (error) {
    console.log("Error while fetching the friends ", error.message);
    return res.status(500).json({ message: "Internal server Error" });
  }
}

export async function sendFriendRequest(req, res) {
  try {
    const myId = req.user._id;
    const { id } = req.params;
    // prevent sending friend request to yourself
    if (myId.equals(id)) {
      return res
        .status(400)
        .json({ message: "You cannot send friend request to yourself" });
    }
    // check if the recipient exist

    const recipient = await User.findById(id);
    if (!recipient) {
      return res.status(404).json({ message: "Recipient not found" });
    }
    // check if user is already friend
    if (recipient.friends.includes(myId)) {
      return res
        .status(400)
        .json({ message: "You are already friends with this user" });
    }

    const existingRequest = await FriendRequest.findOne({
      $or: [
        { sender: myId, recipient: id },
        { sender: id, recipient: myId },
      ],
    });

    if (existingRequest) {
      return res
        .status(400)
        .json({
          message:
            "eihter you or the recipient has already sent a friend request",
        });
    }

    const friendRequest = FriendRequest.create({
      sender: myId,
      recipient: id,
    });
    res.status(201).json(friendRequest);
  } catch (error) {
    console.log("Error while sending the friend request ", error.message);
    return res.status(500).json({ message: "Internal server Error" });
  }
}

export async function acceptFriendRequest(req, res) {
  try {
    const friendUserId = req.params.id; // friend's user ID who sent the request
    const currentUserId = req.user._id; // current logged-in user (recipient)

    // Find the pending friend request where sender = friendUserId and recipient = currentUserId
    const friendRequest = await FriendRequest.findOne({
      sender: friendUserId,
      recipient: currentUserId,
      status: "pending",
    });

    if (!friendRequest) {
      return res.status(404).json({ message: "Friend request not found" });
    }

    // Just to be safe, check recipient matches logged-in user (should already be true here)
    if (!friendRequest.recipient.equals(currentUserId)) {
      return res
        .status(403)
        .json({ message: "You are not authorized to accept this request" });
    }

    // Update status to accepted
    friendRequest.status = "accepted";
    await friendRequest.save();

    // Add each other as friends
    await User.findByIdAndUpdate(friendRequest.sender, {
      $addToSet: { friends: friendRequest.recipient },
    });

    await User.findByIdAndUpdate(friendRequest.recipient, {
      $addToSet: { friends: friendRequest.sender },
    });

    res.status(200).json({ message: "Friend request accepted" });
  } catch (error) {
    console.log("Error while accepting the friend request", error.message);
    return res.status(500).json({ message: "Internal server error" });
  }
}

export async function getOutgoingFriendRequest(req, res) {
  try {
    const outgoingReqs = await FriendRequest.find({
      sender: req.user._id,
      status: "pending",
    }).populate(
      "recipient",
      "fullname profilePic nativeLanguage learningLanguage"
    );
    res.status(200).json(outgoingReqs);
  } catch (error) {
    console.log(
      "Error while getting the outgoing friend request ",
      error.message
    );
    return res.status(500).json({ message: "Internal server Error" });
  }
}

export async function getFriendRequest(req, res) {
  try {
    const currentUserId = req.user._id;

    // Get incoming friend requests where recipient is current user and status is pending
    const incomingReqs = await FriendRequest.find({
      recipient: currentUserId,
      status: "pending",
    }).populate(
      "sender",
      "fullname profilePic nativeLanguage learningLanguage"
    );

    // Get outgoing friend requests where sender is current user and status is pending
    const outgoingReqs = await FriendRequest.find({
      sender: currentUserId,
      status: "pending",
    }).populate(
      "recipient",
      "fullname profilePic nativeLanguage learningLanguage"
    );
    const acceptedReqs = await FriendRequest.find({
      sender: currentUserId,
      status: "accepted",
    }).populate(
      "recipient",
      "fullname profilePic nativeLanguage learningLanguage"
    );

    res.status(200).json({
      incomingReqs,
      outgoingReqs,
      acceptedReqs,
    });
  } catch (error) {
    console.error("Error while fetching friend requests", error.message);
    res.status(500).json({ message: "Internal server error" });
  }
}
