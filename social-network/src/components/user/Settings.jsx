// --- Settings.jsx ---
import React, { useState } from 'react';
import useAuth from '../../hooks/useAuth';
import { Global } from '../../helpers/Global';
import avatar from '../../assets/img/user.png';
import { SerializeForm } from '../../helpers/SerializeForm';

export const Settings = () => {
    const { auth, setAuth } = useAuth();
    const [saved, setSaved] = useState("not_saved");

    const updateUser = async (e) => {
        e.preventDefault();

        const token = `Bearer ${localStorage.getItem("token")}`;
        let newDataUser = SerializeForm(e.target);

        delete newDataUser.file;

        const request = await fetch(Global.url + "user/update", {
            method: "PUT",
            body: JSON.stringify(newDataUser),
            headers: {
                "Content-Type": "application/json",
                "Authorization": token
            }
        });
        const data = await request.json();

        if (data.status === "success" && data.user) {
            setSaved("saved");
        } else {
            setSaved("error");
        }

        // Upload avatar with unique id
        const fileInput = document.querySelector("#avatarFile");
        if (data.status === "success" && fileInput?.files[0]) {
            const formData = new FormData();
            formData.append('profilePhoto', fileInput.files[0]);

            const uploadRequest = await fetch(Global.url + "user/upload", {
                method: "POST",
                body: formData,
                headers: { "Authorization": token }
            });
            const uploadData = await uploadRequest.json();

            if (uploadData.status === "success" && uploadData.user) {
                setAuth(uploadData.user);
                setSaved("saved");
            } else {
                setSaved("error");
            }
        }
    };

    return (
        <div className="max-w-3xl mx-auto px-4 py-6">
            <header className="mb-6">
                <h1 className="title-page">Update your info</h1>
                {saved === "saved" && <div className="alert-success">User updated successfully</div>}
                {saved === "error" && <div className="alert-error">Error updating user</div>}
            </header>

            <div className="card p-6">
                <form className="space-y-4" onSubmit={updateUser}>
                    <div>
                        <label htmlFor="name" className="block text-sm font-medium mb-2">Name</label>
                        <input type="text" name="name" defaultValue={auth.name} className="input" />
                    </div>
                    <div>
                        <label htmlFor="surname" className="block text-sm font-medium mb-2">Surname</label>
                        <input type="text" name="surname" defaultValue={auth.surname} className="input" />
                    </div>
                    <div>
                        <label htmlFor="nick" className="block text-sm font-medium mb-2">Nick</label>
                        <input type="text" name="nick" defaultValue={auth.nick} className="input" />
                    </div>
                    <div>
                        <label htmlFor="bio" className="block text-sm font-medium mb-2">Bio</label>
                        <textarea name="bio" defaultValue={auth.bio} className="input min-h-28" />
                    </div>
                    <div>
                        <label htmlFor="email" className="block text-sm font-medium mb-2">Email</label>
                        <input type="email" name="email" defaultValue={auth.email} className="input" />
                    </div>
                    <div>
                        <label htmlFor="password" className="block text-sm font-medium mb-2">Password</label>
                        <input type="password" name="password" className="input" />
                    </div>
                    <div>
                        <label htmlFor="avatarFile" className="block text-sm font-medium mb-2">Avatar</label>
                        <div className="flex items-center gap-4 mb-2">
                            {auth.image !== "default.png"
                                ? <img src={Global.url + "user/avatar/" + auth.image} className="size-16 rounded-full object-cover" alt="Avatar" />
                                : <img src={avatar} className="size-16 rounded-full object-cover" alt="Avatar" />}
                        </div>
                        <input type="file" name="profilePhoto" id="avatarFile" className="block w-full text-sm text-muted" />
                    </div>
                    <button type="submit" className="btn-brand w-full">Save changes</button>
                </form>
            </div>
        </div>
    );
};