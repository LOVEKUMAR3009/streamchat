import express from 'express';
import { protectRoute } from '../middleware/auth.middleware.js';
import { getRecommendedUsers ,getFriends,acceptFriendRequest,sendFriendRequest,getFriendRequest,getOutgoingFriendRequest} from '../controllers/user.controller.js';

const router = express.Router()


// apply auth middleware to all routes
router.use(protectRoute)
router.get("/",getRecommendedUsers);
router.get("/friends",getFriends);
router.post("/friend-request/:id" ,sendFriendRequest)
router.put("/friend-request/:id/accept" ,acceptFriendRequest)
router.get("/friend-request" ,getFriendRequest)
router.get("/outgoing-friend-request" ,getOutgoingFriendRequest)

export default router;