import React, { useRef, useState } from 'react';
import avatar from '../../../assets/img/user.png';
import useAuth from '../../../hooks/useAuth';
import { Global } from '../../../helpers/Global';
import { Link } from 'react-router-dom';
import { useForm } from '../../../hooks/useForm';
import { toast, errorAlert } from '../../../helpers/alerts';

export const Sidebar = () => {
    const { auth, counters } = useAuth();
    const myId = auth?.id;
    const { form, changed } = useForm({});
    const [isSubmitting, setIsSubmitting] = useState(false);

    // Refs to avoid querySelector
    const formRef = useRef(null);
    const fileRef = useRef(null);

    const savePublication = async (e) => {
        e.preventDefault();
        if (isSubmitting) return;

        try {
            // Get form data
            const text = form.text?.trim() || "";
            if (!text) {
                errorAlert("The field cannot be empty");
                return;
            }
            const payload = { text }

            // Get token
            const rawToken = localStorage.getItem("token") || "";
            const token = rawToken ? `Bearer ${rawToken}` : null;

            setIsSubmitting(true);

            // Create publication
            const request = await fetch(Global.url + "publication/save", {
                method: "POST",
                body: JSON.stringify(payload),
                headers: {
                    "Content-Type": "application/json",
                    ...(token && { Authorization: token })
                }
            });
            const data = await request.json();

            if (!request.ok || data?.status !== "success" || !data?.publication?._id) {
                throw new Error(data?.message || `Error ${request.status} creating post`);
            }

            // 2) Upload image (optional)
            const fileInput = fileRef.current?.files?.[0];
            if (fileInput) {
                const formData = new FormData();
                formData.append("image", fileInput);

                const uploadRequest = await fetch(Global.url + `publication/upload/${data.publication._id}`, {
                    method: "POST",
                    body: formData,
                    headers: {
                        ...(token && { Authorization: token })
                    }
                });

                const uploadData = await uploadRequest.json().catch(() => null);
                if (!uploadRequest.ok || uploadData?.status !== "success") {
                    // The publication exists; only warn about image
                    errorAlert(uploadData?.message || `Error ${uploadRequest.status} uploading image`);
                }
            }

            // Success toast + reset form and file input
            toast("Post created");

            // Reset UI
            changed?.({ target: { name: "text", value: "" } });
            formRef.current?.reset();
            if (fileRef.current) fileRef.current.value = "";


        } catch (error) {
            errorAlert(error.message || "The post could not be created");
            console.error("Error creating publication:", error);
        } finally {
            setIsSubmitting(false);
        }
    }

    const imgSrc = auth?.image && auth.image !== "default.png"
        ? `${Global.url}user/avatar/${auth.image}`
        : avatar;

    return (
        <div className="p-4 md:p-6 space-y-6">
            {/* Greeting header */}
            <header className="mb-2">
                <h1 className="text-xl font-semibold text-text">
                    Hello, {auth?.name}
                </h1>
            </header>

            {/* Profile card */}
            <div className="card p-5">
                <div className="flex items-start gap-4">
                    {/* Avatar */}
                    <img
                        src={imgSrc}
                        alt="Avatar"
                        className="size-16 rounded-full object-cover"
                    />

                    {/* Names + bio */}
                    <div className="flex-1">
                        <Link
                            to={myId ? `/user/profile/${encodeURIComponent(myId)}` : '/user/feed'}
                            className="text-base font-semibold text-text hover:text-brand"
                        >
                            {auth?.name} {auth?.surname}
                        </Link>
                        <p className="text-sm text-muted">@{auth?.nick}</p>

                        {auth?.bio && (
                            <p className="mt-2 text-sm leading-6 text-text">
                                {auth.bio}
                            </p>
                        )}
                    </div>
                </div>

                {/* Stats */}
                <div className="mt-5 grid grid-cols-3 gap-3">
                    <Link
                        to={myId ? `/user/followers/${encodeURIComponent(myId)}` : '/user/followers'}
                        className="rounded-md bg-bg py-3 px-3 text-center hover:bg-black/5 transition clickable"
                    >
                        <span className="block text-xs text-muted">Followers</span>
                        <span className="block text-lg font-semibold text-text">
                            {counters?.followed ?? 0}
                        </span>
                    </Link>

                    <Link
                        to={myId ? `/user/followings/${encodeURIComponent(myId)}` : '/user/followings'}
                        className="rounded-md bg-bg py-3 px-3 text-center hover:bg-black/5 transition clickable"
                    >
                        <span className="block text-xs text-muted">Following</span>
                        <span className="block text-lg font-semibold text-text">
                            {counters?.following ?? 0}
                        </span>
                    </Link>

                    <Link
                        to={myId ? `/user/profile/${encodeURIComponent(myId)}` : '/user/feed'}
                        className="rounded-md bg-bg py-3 px-3 text-center hover:bg-black/5 transition clickable"
                    >
                        <span className="block text-xs text-muted">Posts</span>
                        <span className="block text-lg font-semibold text-text">
                            {counters?.publications ?? 0}
                        </span>
                    </Link>
                </div>
            </div>

            {/* Composer card */}
            <div className="card p-5">
                <form id="publication-form" ref={formRef} onSubmit={savePublication} className="space-y-4">
                    {/* Textarea */}
                    <div>
                        <label htmlFor="text" className="block text-sm font-medium text-text mb-2">
                            What are you thinking about?
                        </label>
                        <textarea
                            id="text"
                            name="text"
                            onChange={changed}
                            className="input min-h-28"
                            placeholder="Write something..."
                        />
                    </div>

                    {/* File input */}
                    <div>
                        <label htmlFor="image" className="block text-sm font-medium text-text mb-2">
                            Upload your photo
                        </label>
                        <input
                            id="file"
                            name="image"
                            type="file"
                            ref={fileRef}
                            className="block w-full text-sm text-muted
                            file:mr-4 file:py-2 file:px-4
                            file:rounded-full file:border-0
                            file:bg-bg file:text-text
                            hover:file:bg-black/5"
                        />
                    </div>

                    {/* Submit */}
                    <div className="flex justify-end">
                        <button
                            type="submit"
                            disabled={isSubmitting}
                            className="btn-brand disabled:opacity-60 disabled:cursor-not-allowed"
                        >
                            Publish
                        </button>
                    </div>
                </form>
            </div>
        </div>
    );
};