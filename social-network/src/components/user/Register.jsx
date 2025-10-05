import React, { useState } from 'react';
import { useForm } from '../../hooks/useForm';
import { Global } from '../../helpers/Global';
import { useNavigate } from 'react-router-dom';
import useAuth from '../../hooks/useAuth';

export const Register = () => {
    const { form, changed } = useForm({});
    const [saved, setSaved] = useState("not_sended");
    const [busy, setBusy] = useState(false); // prevent double submit
    const navigate = useNavigate();
    const { setAuth } = useAuth();

    const saveUser = async (e) => {
        e.preventDefault();
        if (busy) return;
        setBusy(true);

        try {
            // 1) Register the user
            const registerRes = await fetch(Global.url + "user/register", {
                method: "POST",
                body: JSON.stringify(form),
                headers: { "Content-Type": "application/json" }
            });

            const registerData = await registerRes.json();

            if (registerRes.ok && registerData?.status === "success") {
                setSaved("saved");

                // 2) Auto-login using form credentials (email + password)
                const loginRes = await fetch(Global.url + "user/login", {
                    method: "POST",
                    body: JSON.stringify({ email: form.email, password: form.password }),
                    headers: { "Content-Type": "application/json" }
                });

                const loginData = await loginRes.json();

                if (loginRes.ok && loginData?.status === "success" && loginData?.token && loginData?.user) {
                    // Persist session
                    localStorage.setItem("token", loginData.token);
                    localStorage.setItem("user", JSON.stringify(loginData.user));

                    // Update auth context so the app knows you're logged in
                    setAuth(loginData.user);

                    // 3) Redirect to feed
                    navigate("/user/feed", { replace: true });
                } else {
                    // If login fails after register, fallback to login page
                    navigate("/login", { replace: true });
                }
            } else {
                setSaved("error");
            }
        } catch (err) {
            console.error("Register/Login error:", err);
            setSaved("error");
        } finally {
            setBusy(false);
        }
    };

    return (
        <>
            <header className="mb-6">
                <h1 className="title-page">Sign up</h1>
                {saved === "saved" && <div className="alert-success">User register successful</div>}
                {saved === "error" && <div className="alert-error">Error registering user</div>}
            </header>

            <div className="card p-6">
                <form className="space-y-4" onSubmit={saveUser}>
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium mb-2">Name</label>
                        <input type="text" name="name" onChange={changed} className="input" />
                    </div>
                    <div>
                        <label htmlFor="surname" className="block text-sm font-medium mb-2">Surname</label>
                        <input type="text" name="surname" onChange={changed} className="input" />
                    </div>
                    <div>
                        <label htmlFor="nick" className="block text-sm font-medium mb-2">Nick</label>
                        <input type="text" name="nick" onChange={changed} className="input" />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium mb-2">Email</label>
                        <input type="email" name="email" onChange={changed} className="input" />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium mb-2">Password</label>
                        <input type="password" name="password" onChange={changed} className="input" />
                    </div>
                    <button type="submit" className="btn-brand w-full disabled:opacity-60" disabled={busy}>
                        {busy ? "Processing..." : "Sign up"}
                    </button>
                </form>
            </div>
        </>
    );
};
