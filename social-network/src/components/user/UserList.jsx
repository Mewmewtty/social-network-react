import React, { useEffect, useState } from 'react';
import avatar from '../../assets/img/user.png';
import { Global } from '../../helpers/Global';
import { Link } from 'react-router-dom';
import SafeTimeAgo from "../common/SafeTimeAgo";

export const UserList = ({ users, following, setFollowing, loading, hasMore, page, setPage }) => {

    const nextPage = () => {
        if (loading || !hasMore) return;
        let next = page + 1;
        setPage(next);
        console.log("Following: ", following);
    }
    const follow = async (userId) => {

        // Get token
        const token = `Bearer ${localStorage.getItem("token")}`;

        const request = await fetch(Global.url + "follow/save", {
            method: "POST",
            body: JSON.stringify({ followed: userId }),
            headers: {
                "Content-Type": "application/json",
                "Authorization": token
            }
        });
        const data = await request.json();

        if (request.ok && data.status === "success") {
            setFollowing(prev => Array.from(new Set([...prev, String(userId)])));
        }
    }

    const unfollow = async (userId) => {
        // Get token
        const token = `Bearer ${localStorage.getItem("token")}`;

        const request = await fetch(Global.url + "follow/unfollow/" + encodeURIComponent(userId), {
            method: "DELETE",
            headers: {
                "Authorization": token
            }
        });
        const data = await request.json();

        if (request.ok && data.status === "success") {
            setFollowing(prev => prev.filter(fid => fid !== String(userId)));
        }
    }

    return (
        <>
            <div className="space-y-4">
                {users.map((user) => {
                    const id = String(user._id || user.id);
                    const isFollowing = following.includes(id);

                    return (
                        <article key={id} className="card p-5">
                            <div className="flex items-start gap-4">
                                {/* Avatar */}
                                <Link to={`/user/profile/${encodeURIComponent(id)}`} className="shrink-0">
                                    {user.image !== "default.png" ? (
                                        <img
                                            src={Global.url + "user/avatar/" + user.image}
                                            alt="Avatar"
                                            className="size-14 rounded-full object-cover"
                                        />
                                    ) : (
                                        <img
                                            src={avatar}
                                            alt="Avatar"
                                            className="size-14 rounded-full object-cover"
                                        />
                                    )}
                                </Link>

                                {/* User info */}
                                <div className="flex-1">
                                    <div className="flex items-center gap-2 text-sm text-muted">
                                        <Link to={`/user/profile/${encodeURIComponent(id)}`} className="font-medium text-text hover:text-brand">
                                            {user.nick}
                                        </Link>
                                        <span>|</span>
                                        <span className="text-xs">
                                            <SafeTimeAgo value={user?.created_at} locale="en-US" />
                                        </span>
                                    </div>
                                    {user.bio && (
                                        <p className="mt-1 text-sm text-text">{user.bio}</p>
                                    )}
                                </div>

                                {/* Follow/Unfollow button */}
                                <div>
                                    {!isFollowing ? (
                                        <button
                                            type="button"
                                            className="btn-brand text-sm px-3 py-1.5"
                                            onClick={() => follow(id)}
                                        >
                                            Follow
                                        </button>
                                    ) : (
                                        <button
                                            type="button"
                                            className="btn-ghost text-sm px-3 py-1.5"
                                            onClick={() => unfollow(id)}
                                        >
                                            Unfollow
                                        </button>
                                    )}
                                </div>
                            </div>
                        </article>
                    );
                })}
            </div>

            {/* Loading / Empty state */}
            {loading && users.length === 0 && (
                <p className="text-center py-6 text-muted">Loading...</p>
            )}

            {/* Load more button */}
            {hasMore && (
                <div className="flex justify-center mt-6">
                    <button
                        className="btn-ghost px-6 py-2"
                        onClick={nextPage}
                        disabled={loading}
                    >
                        {loading ? "Loading..." : "See more people"}
                    </button>
                </div>
            )}
        </>
    );
};