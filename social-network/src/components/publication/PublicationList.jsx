import React, { useState } from 'react';
import { Global } from '../../helpers/Global';
import { Link } from 'react-router-dom';
import avatar from '../../assets/img/user.png';
import SafeTimeAgo from "../common/SafeTimeAgo";
import { confirm, toast, errorAlert } from "../../helpers/alerts";

export const PublicationList = ({
    page,
    setPage,
    publications = [],
    setPublications,
    loadingPubs,
    setCounters,
    hasMore = false,
    myId,
    routeId,
    refreshFirstPage
}) => {

    const PER_PAGE = 5;

    // Always work with a safe array, even if someone passed the whole API object
    const list = Array.isArray(publications)
        ? publications
        : (publications && Array.isArray(publications.publications) ? publications.publications : []);

    // Date formatter
    /* const formatDateTime = (iso) => {
        try { return new Date(iso).toLocaleString(); } catch { return ''; }
    }; */

    // Token helper
    const token = `Bearer ${localStorage.getItem('token') || ''}`;

    const [deletingIds, setDeletingIds] = useState(new Set());

    // "Load more" handler
    const nextPage = () => {
        if (loadingPubs || !hasMore) return;
        setPage(prev => prev + 1);
    };

    // Delete button
    const deletePublication = async (publicationId) => {
        // Avoid double click
        if (deletingIds.has(String(publicationId))) return;

        try {
            // 1) Confirm dialog
            const ok = await confirm(
                "Delete post?",
                "The post will be permanently deleted"
            );
            if (!ok) return;

            setDeletingIds(prev => new Set(prev).add(String(publicationId)));

            // Optimistic update with snapshot in case there is rollback
            let snapshot = null;
            setPublications(prev => {
                if (!Array.isArray(prev)) return prev;
                snapshot = prev;
                return prev.filter(p => String(p._id) !== String(publicationId));
            });

            // 2) Call API
            const request = await fetch(
                `${Global.url}publication/delete/${encodeURIComponent(publicationId)}`,
                {
                    method: 'DELETE',
                    headers: { Authorization: token }
                }
            );

            let data = null;
            try { data = await request.json(); } catch { /* ignore non-JSON */ }

            if (request.ok && data?.status === 'success') {
                // Instant feedback before refresh
                setPublications(prev => (Array.isArray(prev) ? prev.filter(p => String(p._id) !== String(publicationId)) : []));

                /* setCounters(prev => ({
                    ...prev,
                    publications: Math.max(0, (prev?.publications ?? 1) - 1)
                })); */

                // Refresh (back to first 5 with "Load more" button)
                if (typeof refreshFirstPage === 'function') {
                    await refreshFirstPage();
                }

                // Success toast
                toast("Post deleted");
            } else {
                const msg = data?.message || `Error ${request.status} deleting`;
                errorAlert(msg);
                console.warn('Delete publication failed:', data);
            }
        } catch (error) {
            errorAlert(error.message || "An error occurred while deleting the post.");
            console.error('Delete publication error:', error);
        } finally {
            setDeletingIds(prev => {
                const next = new Set(prev);
                next.delete(String(publicationId));
                return next;
            });
        }
    }

    return (
        <div className="space-y-6">
            {/* Empty states */}
            {loadingPubs && list.length === 0 && (
                <p className="text-center py-6 text-muted">Loading publications…</p>
            )}
            {!loadingPubs && list.length === 0 && (
                <p className="text-center py-6 text-muted">No posts yet.</p>
            )}

            {/* Publications list */}
            {list.map((publication) => {
                const pubUser = publication.user;
                const pubUserId = String(pubUser?._id ?? '');
                const profileHref = pubUserId ? `/user/profile/${encodeURIComponent(pubUserId)}` : '#';

                const avatarSrc =
                    pubUser?.image && pubUser.image !== 'default.png'
                        ? `${Global.url}user/avatar/${encodeURIComponent(pubUser.image)}`
                        : avatar;

                const canDeleteHere = String(pubUser?._id) === String(myId);
                const isDeleting = deletingIds.has(String(publication._id));

                return (
                    <article key={publication._id} className="card p-5">
                        <div className="flex items-start gap-4">
                            {/* Avatar */}
                            <Link to={profileHref}>
                                <img
                                    src={avatarSrc}
                                    alt="Avatar"
                                    className="size-12 rounded-full object-cover"
                                />
                            </Link>

                            {/* Post body */}
                            <div className="flex-1">
                                <div className="flex items-center gap-2 text-sm">
                                    <Link to={profileHref} className="font-semibold text-text hover:text-brand">
                                        {pubUser?.nick}
                                    </Link>
                                    <span className="text-muted">|</span>
                                    <span className="text-muted">
                                        <SafeTimeAgo value={publication?.created_at} locale="en-US" />
                                    </span>
                                </div>

                                {/* Text */}
                                <p className="mt-2 text-text leading-6">{publication.text}</p>

                                {/* Image */}
                                {publication.image && (
                                    <img
                                        src={`${Global.url}publication/media/${encodeURIComponent(publication.image)}`}
                                        alt="Publication"
                                        className="mt-4 rounded-md max-h-96 w-full object-cover"
                                    />
                                )}

                                {/* Delete button (only for own posts) */}
                                {canDeleteHere && (
                                    <div className="mt-4 flex justify-end">
                                        <button
                                            onClick={() => deletePublication(publication._id)}
                                            disabled={isDeleting}
                                            className="icon-btn text-red-600 hover:text-red-700 disabled:opacity-50"
                                            title="Delete"
                                        >
                                            <i className="fa-solid fa-trash-can"></i>
                                        </button>
                                    </div>
                                )}
                            </div>
                        </div>
                    </article>
                );
            })}

            {/* Load more */}
            {!loadingPubs && hasMore && list.length > 0 && (
                <div className="text-center">
                    <button
                        onClick={nextPage}
                        disabled={loadingPubs}
                        className="btn-ghost border border-border mt-4"
                    >
                        {loadingPubs ? "Loading..." : "See more publications"}
                    </button>
                </div>
            )}
        </div>
    );
};