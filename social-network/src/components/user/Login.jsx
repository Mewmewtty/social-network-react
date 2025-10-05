import React, { useState } from 'react';
import { useForm } from '../../hooks/useForm';
import { Global } from '../../helpers/Global';
import { Navigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

export const Login = () => {

    const { form, changed } = useForm({});
    const [saved, setSaved] = useState("not_sent");
    const { setAuth } = useAuth();

    const loginUser = async (e) => {
        e.preventDefault();

        // Get form data
        let loginData = form;

        // Backend request
        const request = await fetch(Global.url + "user/login", {
            method: "POST",
            body: JSON.stringify(loginData),
            headers: {
                "Content-Type": "application/json"
            }
        });
        // Save login state
        const data = await request.json();

        if (data.status === "success") {
            // Persist data
            localStorage.setItem("token", data.token);
            localStorage.setItem("user", JSON.stringify(data.user));
            setSaved("login");

            setTimeout(() => {
                setAuth(data.user);
            }, 1000);

        } else {
            setSaved("error");
        }

    }

    return (
        <>
            <header className="mb-6">
                <h1 className="title-page">Login</h1>
                {saved === "login" && <div className="alert-success">User login successful</div>}
                {saved === "error" && <div className="alert-error">Login error</div>}
            </header>

            <div className="card p-6">
                <form className="space-y-4" onSubmit={loginUser}>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium mb-2">Email</label>
                        <input type="email" id="email" name="email" onChange={changed} className="input" />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium mb-2">Password</label>
                        <input type="password" id="password" name="password" onChange={changed} className="input" />
                    </div>
                    <button type="submit" className="btn-brand w-full">Login</button>
                </form>
            </div>
        </>
    );
};