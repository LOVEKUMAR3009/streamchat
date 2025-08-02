import { Routes,Route, Navigate } from "react-router";
import LoginPage from "./pages/LoginPage";
import HomePage from "./pages/HomePage";
import SignupPage from "./pages/SignupPage";
import ChatPage from "./pages/ChatPage";
import CallPage from "./pages/CallPage";
import OnboardingPage from "./pages/OnboardingPage";
import NotificationPage from "./pages/NotificationPage";

import {Toaster} from 'react-hot-toast';
import { useQuery } from "@tanstack/react-query";

import {axiosInstance} from './lib/axios.js';

export default function App() {


    const {data:authData,isLoading,error} = useQuery({
      queryKey:["authUser"],
      queryFn: async () => {
        const response = await axiosInstance.get('/auth/me');
        return response.data;
      }
    })

    const authUser = authData?.user;
  return (
    <div className= "h-screen" data-theme = "night" >
      <Routes>
        <Route path="/" element={authData?<HomePage />:<Navigate to="/login"/>}/>
        <Route path="/login" element={!authData?<LoginPage />: <Navigate to="/"/>} />
        <Route path="/signup" element={!authData?<SignupPage />:<Navigate to="/"/>} />
        <Route path="/chat" element={authData?<ChatPage />:<Navigate to="/login"/>} />
        <Route path="/call" element={authData?<CallPage />:<Navigate to="/login"/>} />
        <Route path="/notification" element={authData?<NotificationPage />:<Navigate to="/login"/>} />
        <Route path="/onboard" element={authData?<OnboardingPage />:<Navigate to="/login"/>} />
      </Routes>
      <Toaster/>
    </div>
  );
}
