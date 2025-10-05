import React from 'react';
import { Route, Routes, BrowserRouter, Navigate } from 'react-router-dom';
import { PublicLayout } from '../components/layout/public/PublicLayout';
import { Login } from '../components/user/Login';
import { Register } from '../components/user/Register';
import { PrivateLayout } from '../components/layout/private/PrivateLayout';
import { Feed } from '../components/publication/Feed';
import { NotFound } from '../components/NotFound';
import { AuthProvider } from '../context/AuthProvider';
import { Logout } from '../components/user/Logout';
import { People } from '../components/layout/private/People';
import { Profile } from '../components/user/Profile';
import { Settings } from '../components/user/Settings';
import { Followers } from '../components/follow/Followers';
import { Following } from '../components/follow/Following';

export const Routing = () => {
  return (
    <BrowserRouter>
      <AuthProvider>
        <Routes>
          <Route path="/" element={<PublicLayout />}>
            <Route index element={<Login />} />
            <Route path="login" element={<Login />} />
            <Route path="register" element={<Register />} />
          </Route>
          <Route path="user" element={<PrivateLayout />}>
            <Route index element={<Feed />} />
            <Route path="feed" element={<Feed />} />
            {/* <Route path="profile" element={<Profile />} /> */}
            <Route path="settings" element={<Settings />} />
            <Route path="people" element={<People />} />
            <Route path="followings" element={<Following />} />
            <Route path="followings/:userId" element={<Following />} />
            <Route path="followers" element={<Followers />} />
            <Route path="followers/:userId" element={<Followers />} />
            <Route path="logout" element={<Logout />} />
            <Route path="profile/:userId" element={<Profile />} />
          </Route>
          <Route path="*" element={<NotFound />} />
        </Routes>
      </AuthProvider>
    </BrowserRouter>
  )
}

