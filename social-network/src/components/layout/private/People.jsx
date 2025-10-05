import React, { useEffect, useState } from 'react';
import { Global } from '../../../helpers/Global';
import { UserList } from '../../user/UserList';

export const People = () => {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [following, setFollowing] = useState([]);

  useEffect(() => {
    const getUsers = async () => {
      try {
        setLoading(true);
        const token = `Bearer ${localStorage.getItem("token")}`;
        const request = await fetch(Global.url + "user/list/" + page, {
          method: "GET",
          headers: { Authorization: token }
        });
        const data = await request.json();

        if (data.status === "success" && Array.isArray(data.users)) {
          setUsers(prev => {
            const currentUsers = new Set(prev.map(u => u._id));
            const newUsers = data.users.filter(u => !currentUsers.has(u._id));
            return [...prev, ...newUsers];
          });
          setFollowing(prev => {
            const incoming = Array.isArray(data.user_following) ? data.user_following.map(String) : [];
            return Array.from(new Set([...prev, ...incoming]));
          });
          if (typeof data.totalPages === "number" && typeof data.currentPage === "number") {
            setHasMore(data.currentPage < data.totalPages);
          } else {
            setHasMore(data.users.length === 5);
          }
        } else {
          setHasMore(false);
          console.warn("Unexpected payload:", data);
        }
      } catch (error) {
        console.error("Error fetching users:", error);
        setHasMore(false);
      } finally {
        setLoading(false);
      }
    };
    getUsers();
  }, [page]);

  return (
    <div className="max-w-3xl mx-auto px-4 py-6">
      {/* Section header */}
      <header className="mb-6">
        <h1 className="text-2xl font-semibold text-text">People</h1>
      </header>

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
