import expess from 'express';
import { protectRoute } from '../middleware/auth.middleware';


const router = expess.Router();


router.use(protectRoute)




router.get('/token',getStreamToken);


export default chatRoutes