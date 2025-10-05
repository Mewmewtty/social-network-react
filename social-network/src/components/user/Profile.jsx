import React, { useEffect, useRef, useState } from 'react';
import avatar from '../../assets/img/user.png';
import { Global } from '../../helpers/Global';
import { Link, useLocation, useParams } from 'react-router-dom';
import { GetProfile } from '../../helpers/getProfile';
import useAuth from '../../hooks/useAuth';
import { PublicationList } from '../publication/PublicationList';

export const Profile = () => {
  const { auth } = useAuth();
  const { userId } = useParams();

  const location = useLocation();

  // Normalize ids 
  const routeId = String(userId);                   // profile being viewed (from URL)
  const myId = String(auth?.id ?? ''); // logged user's id (JWT sets req.user.id)
  const isMe = myId && routeId && myId === routeId;

  // Profile & counters state
  const [user, setUser] = useState(null);
  const [loadingProfile, setLoadingProfile] = useState(true);

  const [counters, setCounters] = useState({ following: 0, followed: 0, publications: 0 });
  const [loadingCounters, setLoadingCounters] = useState(true);

  //Follow state
  const [iFollow, setIFollow] = useState(false);
  const [loadingIFollow, setLoadingIFollow] = useState(true);
  const [busyFollow, setBusyFollow] = useState(false);

  // Publications + pagination state
  const [publications, setPublications] = useState([]);
  const [loadingPubs, setLoadingPubs] = useState(true);
  const [page, setPage] = useState(1);
  const [hasMore, setHasMore] = useState(true);
  const [currentPage, setCurrentPage] = useState(0);
  const [totalPages, setTotalPages] = useState(0);

  // Avoid requesting the same page twice 
  const fetchedPagesRef = useRef(new Set());

  // Token helper
  const token = `Bearer ${localStorage.getItem('token') || ''}`;

  // Reset everything when profile (routeId) changes
  useEffect(() => {
    if (!routeId) return;

    setUser(null);
    setLoadingProfile(true);

    setCounters({ following: 0, followed: 0, publications: 0 });
    setLoadingCounters(true);

    setPublications([]);
    setLoadingPubs(true);
    setPage(1);
    setHasMore(false);
    setCurrentPage(0);
    setTotalPages(0);

    fetchedPagesRef.current = new Set(); // reset charged pages
  }, [routeId, location.key]);

  // 1) Load profile
  useEffect(() => {
    if (!routeId) return;
    let cancelled = false;

    (async () => {
      setLoadingProfile(true);
      try {
        await GetProfile(routeId, (data) => {
          if (!cancelled) setUser(data);
        });
      } catch (error) {
        console.error('Profile load error:', error);
        if (!cancelled) setUser(null);
      } finally {
        if (!cancelled) setLoadingProfile(false);
      }
    })();
    return () => { cancelled = true; };
  }, [routeId, location.key]);

  // 2) Load counters
  useEffect(() => {
    if (!routeId) return;
    let cancelled = false;

    (async () => {
      setLoadingCounters(true);
      try {
        const request = await fetch(`${Global.url}user/counters/${encodeURIComponent(routeId)}`, {
          headers: { Authorization: token }
        });
        const data = await request.json();

        if (request.ok && data.status === 'success') {
          const c = data.counters ?? {
            following: data.following,
            followed: data.followed,
            publications: data.publications,
          };
          if (!cancelled) {
            const parsed = {
              following: Number(c?.following ?? 0),
              followed: Number(c?.followed ?? 0),
              publications: Number(c?.publications ?? 0),
            };
            setCounters(parsed);

            // If there aren't any posts, hide the button
            setHasMore(parsed.publications > 0);
            if (parsed.publications === 0) {
              setLoadingPubs(false);
            }
          }
        } else {
          console.warn('Unexpected counters payload:', data);
          if (!cancelled) {
            setCounters({ following: 0, followed: 0, publications: 0 });
            setHasMore(false);
            setLoadingPubs(false);
          }
        }
      } catch (error) {
        console.error('Counters load error:', error);
        if (!cancelled) {
          setCounters({ following: 0, followed: 0, publications: 0 });
          setHasMore(false);
          setLoadingPubs(false);
        }
      } finally {
        if (!cancelled) setLoadingCounters(false);
      }
    })();

    return () => { cancelled = true; };
  }, [routeId, token, location.key]);

  // 3) Check if I follow target
  useEffect(() => {
    if (!routeId) return;
    let cancelled = false;
    (async () => {
      setLoadingIFollow(true);
      try {
        if (isMe || !myId) { if (!cancelled) setIFollow(false); return; }

        const request = await fetch(`${Global.url}follow/followings`, {
          headers: { Authorization: token }
        });
        const data = await request.json();

        if (request.ok && data.status === 'success') {
          const ids = (data.user_following || []).map(String);
          if (!cancelled) setIFollow(ids.includes(routeId));
        } else {
          console.warn('Unexpected followings payload:', data);
          if (!cancelled) setIFollow(false);
        }
      } catch (error) {
        console.error('Follow status error:', error);
        if (!cancelled) setIFollow(false);
      } finally {
        if (!cancelled) setLoadingIFollow(false);
      }
    })();

    return () => { cancelled = true; };
  }, [routeId, myId, isMe, token]);

  // 4) Load publications WHEN page changes (and only if counters say there are some)
  useEffect(() => {
    if (!routeId) return;
    if (loadingCounters) return;                  // wait for counters
    if (counters.publications === 0) return;      // avoid 404
    if (fetchedPagesRef.current.has(page)) return; // avoid requesting the same page twice

    let cancelled = false;
    (async () => {
      try {
        setLoadingPubs(true);
        const request = await fetch(`${Global.url}publication/user/${encodeURIComponent(routeId)}/${page}`, {
          method: 'GET',
          headers: {
            'Content-Type': 'application/json',
            Authorization: token
          }
        });
        const data = await request.json();

        if (cancelled) return;

        if (request.ok && data.status === 'success') {
          const docs = Array.isArray(data.publications) ? data.publications : [];

          // Append with de-dup by _id
          setPublications(prev => {
            const merged = page === 1 ? docs : [...prev, ...docs];
            const seen = new Set();
            return merged.filter(p => {
              const id = String(p?._id ?? p?.id ?? '');
              if (!id || seen.has(id)) return false;
              seen.add(id);
              return true;
            });
          });

          // Backend: totalPages/currentPage
          const totalPages = Number(data.totalPages ?? 1);
          const currentPage = Number(data.currentPage ?? page);
          setTotalPages(totalPages);
          setCurrentPage(currentPage);
          setHasMore(currentPage < totalPages);

          // Mark page as charged (avoid duplicated requests)
          fetchedPagesRef.current.add(page);
        } else {
          // API sends 404 when there are no publications
          if (page === 1) setPublications([]);
          setHasMore(false);
        }
      } catch (error) {
        console.error('Publications load error:', error);
        if (!cancelled) {
          if (page === 1) setPublications([]);
          setHasMore(false);
        }
      } finally {
        if (!cancelled) setLoadingPubs(false);
      }
    })();

    return () => { cancelled = true; };
  }, [routeId, page, token, counters.publications, loadingCounters, location.key]);

  if (loadingProfile) return <p className="text-center py-8 text-muted">Loading profile…</p>;
  if (!user) return <p className="text-center py-8 text-red-600">Error loading profile.</p>;

  // Prefer Mongo _id from loaded profile for links, fallback to routeId
  const targetIdForLinks = String(user?._id ?? routeId);

  const profileImage =
    user?.image && user.image !== 'default.png'
      ? `${Global.url}user/avatar/${encodeURIComponent(user.image)}`
      : avatar;

  // Helper: reload first page of publications
  const refreshFirstPage = async () => {
    fetchedPagesRef.current = new Set();
    setPage(1);
    setHasMore(false);
    setLoadingPubs(true);

    try {
      const res = await fetch(
        `${Global.url}publication/user/${encodeURIComponent(routeId)}/1`,
        {
          headers: {
            'Content-Type': 'application/json',
            Authorization: token
          }
        }
      );
      const data = await res.json();

      if (res.ok && data.status === 'success') {
        const docs = Array.isArray(data.publications) ? data.publications : [];
        setPublications(docs);

        const totalPages = Number(data.totalPages ?? 1);
        const currentPage = Number(data.currentPage ?? 1);
        setHasMore(currentPage < totalPages);

        // Mark first as loaded 
        fetchedPagesRef.current.add(1);

      } else {
        setPublications([]);
        setHasMore(false);
      }
    } catch (err) {
      console.error('Refresh first page error:', err);
      setPublications([]);
      setHasMore(false);
    } finally {
      setLoadingPubs(false);
    }
  };

  // Follow
  const handleFollow = async () => {
    try {
      setBusyFollow(true);
      const request = await fetch(`${Global.url}follow/save`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json', Authorization: token },
        body: JSON.stringify({ followed: routeId })
      });
      const data = await request.json();
      if (request.ok && data.status === 'success') {
        setIFollow(true);
        setCounters(prev => ({ ...prev, followed: (prev.followed ?? 0) + 1 }));
      } else {
        console.warn('Follow failed:', data);
      }
    } catch (error) {
      console.error('Follow error:', error);
    } finally {
      setBusyFollow(false);
    }
  };

  // Unfollow
  const handleUnfollow = async () => {
    try {
      setBusyFollow(true);
      const request = await fetch(`${Global.url}follow/unfollow/${encodeURIComponent(routeId)}`, {
        method: 'DELETE',
        headers: { Authorization: token }
      });
      const data = await request.json();
      if (request.ok && data.status === 'success') {
        setIFollow(false);
        setCounters(prev => ({ ...prev, followed: Math.max(0, (prev.followed ?? 0) - 1) }));
      } else {
        console.warn('Unfollow failed:', data);
      }
    } catch (error) {
      console.error('Unfollow error:', error);
    } finally {
      setBusyFollow(false);
    }
  };


  return (
    <div className="max-w-3xl mx-auto py-6 px-4 space-y-6">
      {/* Profile header card */}
      <div className="card p-5">
        <div className="flex items-start gap-5">
          {/* Avatar */}
          <img src={profileImage} alt="Avatar" className="size-20 rounded-full object-cover" />

          {/* Names and actions */}
          <div className="flex-1">
            <p className="text-xl font-semibold text-text">{user?.nick}</p>
            <p className="text-sm text-muted">{user?.name} {user?.surname}</p>

            {/* Bio */}
            {user?.bio && (
              <p className="mt-2 text-sm leading-6 text-text">{user.bio}</p>
            )}

            {/* Follow / Unfollow */}
            {!isMe && (
              <div className="mt-3">
                {loadingIFollow ? (
                  <button className="btn-ghost" disabled>...</button>
                ) : iFollow ? (
                  <button
                    onClick={handleUnfollow}
                    disabled={busyFollow}
                    className="btn-ghost text-sm px-3 py-1.5"
                  >
                    {busyFollow ? "..." : "Unfollow"}
                  </button>
                ) : (
                  <button
                    onClick={handleFollow}
                    disabled={busyFollow}
                    className="btn-brand disabled:opacity-60"
                  >
                    {busyFollow ? "..." : "Follow"}
                  </button>
                )}
              </div>
            )}
          </div>
        </div>

        {/* Stats */}
        <div className="mt-5 grid grid-cols-3 gap-3">
          <Link to={`/user/followings/${encodeURIComponent(targetIdForLinks)}`} className="text-center p-3 rounded-md bg-bg hover:bg-black/5 transition">
            <span className="block text-xs text-muted">Following</span>
            <span className="block text-lg font-semibold">{loadingCounters ? "…" : counters.following}</span>
          </Link>
          <Link to={`/user/followers/${encodeURIComponent(targetIdForLinks)}`} className="text-center p-3 rounded-md bg-bg hover:bg-black/5 transition">
            <span className="block text-xs text-muted">Followers</span>
            <span className="block text-lg font-semibold">{loadingCounters ? "…" : counters.followed}</span>
          </Link>
          <Link to={`/user/profile/${encodeURIComponent(targetIdForLinks)}`} className="text-center p-3 rounded-md bg-bg hover:bg-black/5 transition">
            <span className="block text-xs text-muted">Posts</span>
            <span className="block text-lg font-semibold">{loadingCounters ? "…" : counters.publications}</span>
          </Link>
        </div>
      </div>

      {/* Publications */}
      <PublicationList
        page={page}
        setPage={setPage}
        publications={publications}
        setPublications={setPublications}
        loadingPubs={loadingPubs}
        setCounters={setCounters}
        hasMore={hasMore}
        myId={myId}
        routeId={routeId}
        refreshFirstPage={() => setPage(1)}
      />
    </div>
  );
};