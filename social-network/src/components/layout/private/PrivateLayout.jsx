import React from 'react';
import { Header } from './Header';
import { Navigate, Outlet } from 'react-router-dom';
import { Sidebar } from './Sidebar';
import useAuth from '../../../hooks/useAuth';

export const PrivateLayout = () => {
  const { auth, loading } = useAuth();

  if (loading) {
    /* Loading state while auth is resolving */
    return <p className="text-center py-8 text-muted">Loading...</p>;
  }

  if (!auth.id) {
    /* Redirect unauthenticated users to login */
    return <Navigate to="/login" />;
  }

  return (
    <>
      {/* Sticky top header (private) */}
      <Header />

      {/* Main layout container */}
      <div className="mx-auto max-w-6xl px-4 py-6">
        {/* Responsive columns: sidebar + content */}
        <div className="flex flex-col md:flex-row gap-6 min-h-[calc(100vh-64px-3rem)]">

          {/* Sidebar column */}
          <aside className="w-full md:w-72 shrink-0">
            <Sidebar />
          </aside>

          {/* Content column */}
          <main className="flex-1 bg-bg">
            {/* Pages (Feed, Profile, Followers, etc.) render here */}
            <Outlet />
          </main>
        </div>
      </div>
    </>
  );
};
