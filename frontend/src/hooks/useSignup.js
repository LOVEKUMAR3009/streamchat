import React from 'react'
import { useMutation, useQueryClient } from '@tanstack/react-query'
import {signup} from '../lib/api'
import { Navigate, useNavigate } from 'react-router'
const useSignup = () => {
    const queryClient = useQueryClient();
    const navigate = useNavigate();
    const {mutate ,isPending ,error} = useMutation({
    mutationFn: signup,
    onSuccess:()=> {
      queryClient.invalidateQueries({queryKey:["authUser"]}),
      navigate("/onboard")
    }
  })
  return {error,isPending,signupMutation:mutate}
}

export default useSignup
