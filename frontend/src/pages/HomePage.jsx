import React, { useEffect, useState } from "react";
import { Link } from "react-router";
import { useQueryClient, useQuery, useMutation } from "@tanstack/react-query";
import {
  getUserFriends,
  getRecommendedUsers,
  getOutgoingFriendReq,
  sendFriendRequest,
} from "../lib/api";
import {
  CheckCircleIcon,
  MapIcon,
  MapPinIcon,
  UserIcon,
  UserPlusIcon,
} from "lucide-react";
import PageLoader from "../components/PageLoader";
import FriendCard from "../components/FriendCard";
import NoFriendsFound from "../components/NoFriendsFound";
import RecommendedUser from "../components/RecommendedUser";
import { getLanguageFlag } from "../components/FriendCard";
import { capitialize } from "../lib/utils";

const HomePage = () => {
  const queryClient = useQueryClient();
  const [outgoingRequestIds, setOutgoingRequestIds] = useState(new Set());

  const { data: friends = [], isLoading: loadingFriends } = useQuery({
    queryKey: ["friends"],
    queryFn: getUserFriends,
  });
  console.log(friends);
  const { data: recommendedUsers = [], isLoading: loadingUsers } = useQuery({
    queryKey: ["users"],
    queryFn: getRecommendedUsers,
  });
  const { data: outgoingFriendReqs } = useQuery({
    queryKey: ["outgoingFriendReqs"],
    queryFn: getOutgoingFriendReq,
  });

  const { mutate: sendRequestMutation, isPending } = useMutation({
    mutationFn: sendFriendRequest,
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["outgoingFriendReqs"] });
    },
  });

  useEffect(() => {
    const outGoingIds = new Set();
    if (outgoingFriendReqs && outgoingFriendReqs.length > 0) {
      outgoingFriendReqs.forEach((req) => {
        outGoingIds.add(req.recipient._id);
      });
    }
    setOutgoingRequestIds(outGoingIds);
  }, [outgoingFriendReqs]);
  return (
    <div className="p-4 sm:p-6 lg:p-8">
      <div className="container mx-auto space-y-10">
        <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
          <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
            Your Friends
          </h2>
          <Link to="/notifications" className="btn btn-outline btn-sm">
            <UserIcon className="mr-2 size-4" />
            Friend Requests
          </Link>
        </div>

        {loadingFriends ? (
          // <div className='flex justify-center py-12'>
          //   <span className='loading loading-spinner loading-lg'/>
          // </div>
          <PageLoader />
        ) : friends.length === 0 ? (
          <NoFriendsFound />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-4">
            {friends.map((friend) => (
              <FriendCard key={friend._id} friend={friend} />
            ))}
          </div>
        )}

        <section>
          <div className="mb-6 sm:mb-8">
            <div className="flex flex-col sm:flex-row items-start sm:items-center justify-between gap-4">
              <div>
                <h2 className="text-2xl sm:text-3xl font-bold tracking-tight">
                  Meet New Learner
                </h2>
                <p className="opcity-70">
                  Discover perfect language exchange partners based on your
                  profile
                </p>
              </div>
            </div>
          </div>
        </section>

        {loadingUsers ? (
          <PageLoader />
        ) : recommendedUsers.length === 0 ? (
          <div className="card bg-base-200 text-center p-6">
            <h3 className="font-semibold text-lg mb-2">
              No recommendation available
            </h3>
            <p className="text-base-content opacity-70">
              Check back later for new language partners!
            </p>
          </div>
        ) : (
          <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-6">
            {recommendedUsers.map((user) => {
              const hasRequestSent = outgoingRequestIds.has(user._id);
              return (
                <div
                  key={user._id}
                  className="card bg-base-200 hover:shadow-lg transition-all duration-300"
                >
                  <div className="card-body p-5 space-y-4 ">
                    <div className="flex items-center gap-4">
                      <div className="avatar size-16 rounded-full">
                        <img src={user.profilePic} alt={user.fullName} />
                        {/* <p>{user.fullName}</p> */}
                      </div>

                      <div>
                        <h3 className="font-semibold text-lg">
                          {capitialize(user.fullname)}
                        </h3>

                        {user.location && (
                          <div className="flex items-center text-xs opacity-70 mt-1">
                            <MapPinIcon className="size-3 mr-1" />
                            {user.location}
                          </div>
                        )}
                      </div>
                    </div>

                    {/* lnaguage with flag */}

                    <div className="flex flex-wrap gap-1.5">
                      <span className="badge badge-secondary rounded-xl ">
                        {getLanguageFlag(user.nativeLanguage)}
                        Native:{capitialize(user.nativeLanguage)}
                      </span>
                      <span className="badge badge-outline rounded-xl">
                        {getLanguageFlag(user.learningLanguage)}
                        Learining:{capitialize(user.learningLanguage)}
                      </span>
                    </div>

                    {user.bio && (
                      <p className="text-sm opacity-70">{user.bio}</p>
                    )}

                    <button
                      //  className={`btn w-full mt-2${hasRequestSent?"btn-disabled"  :"btn-secondary"}`}
                      className={`btn w-full mt-2 ${
                        hasRequestSent ? "btn-disabled" : "btn-secondary"
                      }`}
                      onClick={() => {
                        sendRequestMutation(user._id);
                      }}
                      disabled={hasRequestSent || isPending}
                    >
                      {hasRequestSent ? (
                        <>
                          <CheckCircleIcon className="size-4 mr-2" />
                          Request Sent
                        </>
                      ) : (
                        <>
                          <UserPlusIcon className="size-4 mr-2" />
                          Send Friend Request
                        </>
                      )}
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default HomePage;
