import React, { useState } from "react";
import { ShipWheelIcon } from "lucide-react";
import { Link } from "react-router-dom";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import {signup} from '../lib/api';


const SignupPage = () => {
  const [signupData, setSignupData] = useState({
    fullname: "",
    email: "",
    password: "",
  });

  const queryClient = useQueryClient();
  const {mutate:signupMutation ,isPending ,error} = useMutation({
    mutationFn: signup,
    onSuccess:()=> queryClient.invalidateQueries({queryKey:["authUser"]})

  })

  const handleSignup = (e) => {
    e.preventDefault();
    signupMutation(signupData)
  };
  return (
    <div className="min-h-screen flex items-center justify-center  p-4 sm:p-6 md:p-8 " data-theme="first">

      <div className="border border-primary/25 flex flex-col lg:flex-row w-full max-w-5xl mx-auto bg-base-100 rounded-xl shadow-lg overflow-hidden">


        {/* signup form left side */}
        <div className="w-full lg:w-1/2 pd-4 sm:p-8 flex flex-col ">
          {/* logo */}
          <div className="mb-4 flex items-center justify-start gap-2">
            <ShipWheelIcon className="size=-9 text-primary"/>
            <span className="text-3xl font-bold fomt-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">
              Streamify
            </span>
          </div>
          
          {/* error message if any */}
          {error && (
            <div className="alert alert-error">
              <span>{error.response.data.message}</span>
            </div>
          ) }
          <div className="w-full">

            <form onSubmit={handleSignup}>
              <div className="space-y-4 ">
                <div>
                  <h2 className="text-xl font-semibold">Create an Account</h2>
                  <p className="text-sm opacity-70">
                    Join streamfiy
                  </p>
                </div>
                <div className="space-y-3">
                  {/* fullname */}
                  <div className="form-control w-full">
                    <label className="label">
                      <span className="label-text">Full Name</span>
                    </label>

                    <input type="text"
                      placeholder="love"
                      className="input input-bordered w-full"
                      value={signupData.fullname}
                      onChange={(e)=> setSignupData({...signupData,fullname:e.target.value})}
                    />
                  </div>

                  {/* email */}
                  <div className="form-control w-full">
                    <label className="label">
                      <span className="label-text">Email</span>
                    </label>

                    <input type="email"
                      placeholder="abc@123gmail.com"
                      className="input input-bordered w-full"
                      value={signupData.email}
                      onChange={(e)=> setSignupData({...signupData,email:e.target.value})}
                    />
                  </div>

                  {/* password */}
                  <div className="form-control w-full">
                    <label className="label">
                      <span className="label-text">Password</span>
                    </label>

                    <input type="password"
                      placeholder="********"
                      className="input input-bordered w-full"
                      value={signupData.password}
                      onChange={(e)=> setSignupData({...signupData,password:e.target.value})}
                    />

                    <p className="text-xs opcaity-70 mt-1">
                      Password must be at least 6 characters long
                    </p>
                  </div>

                  {/* terms and condition */}
                  <div className="form-control">
                    <label className="label cursor-pointer justify-start gap-2">
                      <input type="checkbox" className="checkbox checkbox-sm" required/>
                      <span className="text-xs leading-tight">
                        I agree to the{""}
                      </span>
                      <span className="text-primary hover:underline">terms of services</span> and{" "}
                      <span className="text-primary hover:underline">Privacy Policy</span>

                    </label>
                  </div>
                </div>

                <button className="btn btn-primary w-full" type="submit">
                  {isPending? (<span className="loading loading-spinner loading-xs">loading...</span>):"Create Account"}
                </button>

                <div className="text-center mt-4">
                  <p className="text-sm">
                    Already have an account?{" "}
                    <Link to="/login" className="text-primary hover:underline">
                    Sign in</Link>
                  </p>
                </div>

              </div>
            </form>
          </div>


        </div>


        {/* signup form right side */}

        <div className="hidden lg:flex w-full lg:w-1/2 bg-primary/10 items-center justify-center">
          <div className="max-w-mid p-8">

            {/* Illustraiton */}
            <div className="relative aspect-square max-w-sm mx-auto">
              <img src="/signup_image.svg" alt="Language connection illustration" className="w-full h-full"/>
            </div>

            <div className="text-center space-y-3 mt-6">
              <h2 className="text-xl font-semibold">
                Connect with Language Partners worldwide
              </h2>
              <p className="opacity-70">
                Practice converstaion ,make friend and learn new language
              </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  );
};

export default SignupPage;

