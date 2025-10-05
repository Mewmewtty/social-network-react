import React, { useState, useEffect, createContext } from 'react';
import { Global } from '../helpers/Global';

const AuthContext = createContext();

export const AuthProvider = ({ children }) => {

    const [auth, setAuth] = useState({});
    const [counters, setCounters] = useState({});
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        authUser();
    }, []);

    const authUser = async () => {
        // Get user info from localStorage
        const token = localStorage.getItem("token");
        const user = localStorage.getItem("user");

        if (!token || !user) {
            setLoading(false);
            return false;
        }

        // Convert to JS Object
        const userObj = JSON.parse(user);
        const userId = userObj.id;

        // Check token with Ajax and get user info
        const request = await fetch(Global.url + "user/profile/" + userId, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });
        const data = await request.json();

        // Check token with Ajax and get user counters
        const requestCounters = await fetch(Global.url + "user/counters/" + userId, {
            method: "GET",
            headers: {
                "Content-Type": "application/json",
                "Authorization": `Bearer ${token}`
            }
        });
        const dataCounters = await requestCounters.json();

        // Set state
        setAuth(data.user);
        setCounters(dataCounters);
        setLoading(false);

        if (data.status !== "success") {
            localStorage.removeItem("token");
            localStorage.removeItem("user");
            setAuth({});
            setCounters({});
            setLoading(false);
            return;
        }
    }

    return (
        <AuthContext.Provider
            value={
                {
                    auth,
                    setAuth,
                    counters,
                    setCounters,
                    loading
                }
            }>
            {children}
        </AuthContext.Provider>
    )
}

export default AuthContext;