import React, { useEffect, useState } from 'react';
import { UserList } from '../user/UserList';
import { useParams } from 'react-router-dom';
import { Global } from '../../helpers/Global';
import useAuth from '../../hooks/useAuth';
import { GetProfile } from '../../helpers/getProfile';

export const Followers = () => {

    const [users, setUsers] = useState([]);
    const [loading, setLoading] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(true);
    const [following, setFollowing] = useState([]);
    const [userProfile, setUserProfile] = useState(null);

    const { auth } = useAuth(); // fallback to logged user if no userId
    const { userId: rawUserId } = useParams();
    const safeUserId = rawUserId && rawUserId !== 'undefined' ? rawUserId : undefined;

    useEffect(() => {
        const getUsers = async () => {

            try {
                setLoading(true);

                // Get token
                const token = `Bearer ${localStorage.getItem("token")}`;

                const url = safeUserId
                    ? `${Global.url}follow/followers/${encodeURIComponent(safeUserId)}/${page}`
                    : `${Global.url}follow/followers?page=${page}`;

                // Request to get users
                const request = await fetch(url,
                    {
                        method: 'GET',
                        headers: { Authorization: token }
                    }
                );

                const data = await request.json();

                if (!request.ok || data.status !== 'success') {
                    setHasMore(false);
                    console.warn('Unexpected payload:', data);
                    return;
                }
                // This endpoint returns: followers (each item has .user populated)
                const pageUsers = Array.isArray(data.followers)
                    ? data.followers.map(f => f.user).filter(Boolean)
                    : [];

                // Accumulates users without duplicates (by _id)
                setUsers(prev => {
                    const seen = new Set(prev.map(u => String(u._id || u.id)));
                    const fresh = pageUsers.filter(u => !seen.has(String(u._id || u.id)));
                    return [...prev, ...fresh];
                });

                // Accumulates followed ids (normalized to string)
                setFollowing(prev => {
                    const incoming = Array.isArray(data.user_following)
                        ? data.user_following.map(String)
                        : [];
                    return Array.from(new Set([...prev, ...incoming]));
                });

                // Pagination
                if (typeof data.totalPages === 'number' && typeof data.currentPage === 'number') {
                    setHasMore(data.currentPage < data.totalPages);
                } else {
                    setHasMore(pageUsers.length > 0);
                }

            } catch (error) {
                console.error("Error fetching followers:", error);
                setHasMore(false);
            } finally {
                setLoading(false);
            }
        };

        getUsers();
        // Fetch profile (uses auth as fallback when there is no :userId)
        GetProfile(safeUserId, setUserProfile, auth);

    }, [page, safeUserId, auth]);

    // If you change :userId, it resets the list and the page
    useEffect(() => {
        setUsers([]);
        setFollowing([]);
        setPage(1);
        setHasMore(true);
    }, [safeUserId]);


    return (
        <div className="max-w-3xl mx-auto px-4 py-6">
            {/* Page header */}
            <header className="mb-6">
                <h1 className="text-2xl font-semibold text-text">
                    Followers{userProfile ? ` of ${userProfile.nick || userProfile.name || ''}` : ''}
                </h1>
            </header>

            {/* Followers list */}
            <UserList
                users={users}
                following={following}
                setFollowing={setFollowing}
                loading={loading}
                hasMore={hasMore}
                page={page}
                setPage={setPage}
            />
        </div>
    );
};
