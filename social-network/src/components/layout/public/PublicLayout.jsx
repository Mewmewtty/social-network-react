import React from 'react';
import { Header } from './Header';
import { Navigate, Outlet } from 'react-router-dom';
import useAuth from '../../../hooks/useAuth';

export const PublicLayout = () => {
  const { auth, loading } = useAuth();

  if (loading) {
    /* Loading state while auth is resolving */
    return <p className="text-center py-8 text-muted">Loading...</p>;
  }

  // If user is already logged in → redirect to feed
  if (auth.id) {
    return <Navigate to="/user/feed" />;
  }

  return (
    <>
      {/* Top navigation (public) */}
      <Header />

      {/* Main content area */}
      <main className="mx-auto max-w-6xl px-4 py-6">
        <Outlet />
      </main>
    </>
  );
};
