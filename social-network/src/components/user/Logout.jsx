import React, { useEffect } from 'react';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

export const Logout = () => {

    const {setAuth, setCounters} = useAuth();
    const navigate = useNavigate();

    useEffect(() => {
        // Clean LocalStorage
        localStorage.clear();

        // Set global states
        setAuth({});
        setCounters({});

        // Redirect to login
        navigate("/login");
    });

  return (
    <div>Signing out...</div>
  )
}
