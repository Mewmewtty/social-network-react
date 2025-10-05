import React from 'react';
import { Link } from 'react-router-dom';
import { Header } from './layout/public/Header';

export const NotFound = () => {
  return (
    <>
      {/* Top navigation */}
      <Header />

      {/* Main content */}
      <section className="flex flex-col items-center justify-center min-h-[calc(100vh-64px)] px-4 py-12 text-center">
        <header>
          {/* Title */}
          <h1 className="text-5xl font-bold text-text mb-4">
            404
          </h1>
          <p className="text-lg text-muted mb-6">
            Oops! The page you are looking for does not exist.
          </p>

          {/* Back to home */}
          <Link
            to="/"
            className="btn-brand"
          >
            Back to home
          </Link>
        </header>
      </section>
    </>
  );
};
