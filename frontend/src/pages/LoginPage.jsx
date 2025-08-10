import { useQueryClient,useMutation } from '@tanstack/react-query';
import React, { useState } from 'react'
import { login } from '../lib/api';
import PageLoader from '../components/PageLoader';
import {ShipWheelIcon} from 'lucide-react'
import {Link} from 'react-router-dom'
import useLogin from '../hooks/useLogin';
const LoginPage = () => {

  const [loginData,setLoginData] = useState({
    email:"",
    password:""
  });
  const {loginMutation,isPending,error} = useLogin();
  console.log(error)

  const handleLogin = (e)=>{
    e.preventDefault();
    loginMutation(loginData)
  }

  // if(!isPending) return <PageLoader/>
  return (
    <div className='h-screen  flex items-center justify-center p-4 sm:p-6 md:p-8' data-theme = "forest">
      <div className='border border-primary/25 flex flex-col lg:flex-row w-full max-w-5xl bg-base-100 rounded-xl shadow-lg overflow-hidden'>

        {/* login Form  */}
        <div className="w-full lg:w-1/2 p-4 sm:p-8 flex flex-col " >
            <div className='mb-4 flex items-center justify-start gap-2'>
                <ShipWheelIcon className="size-9 text-primary"/>
                <span className="text-3xl font-bold fomt-mono bg-clip-text text-transparent bg-gradient-to-r from-primary to-secondary tracking-wider">
                  Streamify
                </span>
            </div>

            {/* error messasge display*/}
            {error && (
              <div className='alert alert-error mb-4'>
                <span>{error?.response?.data?.message || "Login failed. Please try again."}</span>


              </div>
            )}

            <div className='w-full'>
              <form onSubmit={handleLogin}>
                <div className='space-y-4 '>
                   <div>
                    <h2 className='text-xl font-semibold'>Welcome Back</h2>
                    <p className='text-sm opacity-70'>
                      Sign in to your account to continue your learning journey
                    </p>
                   </div>

                   <div className='flex flex-col gap-3'>
                      <div className='form-control w-full space-y-2'>
                        <label className='label'>
                          <span className='label-text'>Email</span>
                        </label>
                        <input  
                          type='email'
                          placeholder='abc123@gmail.com'
                          className='input input-bordered w-full '
                          value={loginData.email}
                          onChange={(e)=>setLoginData({...loginData,email:e.target.value})}
                          required
                        />
                      </div>

                      {/* // passoword */}
                      <div className='form-control w-full space-y-2'>
                        <label className='label'>
                          <span className='label-text'>Password</span>
                        </label>
                        <input  
                          type='password'
                          placeholder='********'
                          className='input input-bordered w-full '
                          value={loginData.password}
                          onChange={(e)=>setLoginData({...loginData,password:e.target.value})}
                          required
                        />
                      </div>


                      <button type='submit' className='btn btn-primary w-full' disabled= {isPending}>
                        {isPending?(
                          <>
                            <span className='loading loading-spinner loading-xs'>
                            </span>
                              Signing in...
                          </>
                        ):(
                          "Sign in"
                        )}
                      </button>

                      <div className='text-center mt-4'>
                        <p className='text-sm'>
                          Dont't have account?{" "}
                          <Link to='/signup' className="text-primary hover:underline">
                          Create account
                          </Link>
                        </p>
                      </div>
                   </div>
                </div>
              </form>
            </div>
        </div>



        {/* Image section  */}
        <div className='hidden lg:flex w-full lg:w-1/2 bg-primary/10 items-center justify-center'>
          <div className='max-w-md p-8'>

            {/* Illustration  */}
            <div className='relative aspect-square max-w-sm mx-auto'>
                <img src="/signup_image.svg" alt="language connection illustration" className='w-full h-full' />
            </div>
            
            <div className='text-center space-y-3 mt-6'>
                <h2 className='text-xl font-semibold'>Connect with language partners worldwide</h2>
                <p className='opacity-70'>
                  Practice conversation,make friends and improve your language skills
                </p>
            </div>
          </div>
        </div>
      </div>
    </div>
  )
}

export default LoginPage
