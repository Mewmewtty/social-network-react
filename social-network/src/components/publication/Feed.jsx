import React, { useEffect, useRef, useState } from 'react';
import { Global } from '../../helpers/Global';
import useAuth from '../../hooks/useAuth';
import { PublicationList } from '../publication/PublicationList';

export const Feed = () => {
    const { auth } = useAuth();
    const myId = String(auth?.id ?? '');

    const [publications, setPublications] = useState([]);
    const [loadingPubs, setLoadingPubs] = useState(true);
    const [page, setPage] = useState(1);
    const [hasMore, setHasMore] = useState(false);
    const [currentPage, setCurrentPage] = useState(0);
    const [totalPages, setTotalPages] = useState(0);

    const fetchedPagesRef = useRef(new Set());
    const token = `Bearer ${localStorage.getItem('token') || ''}`;

    useEffect(() => {
        setPublications([]);
        setLoadingPubs(true);
        setPage(1);
        setHasMore(false);
        setCurrentPage(0);
        setTotalPages(0);
        fetchedPagesRef.current = new Set();
    }, []);

    // Fetch when "page" changes
    useEffect(() => {
        let cancelled = false;
        const fetchPage = async () => {
            if (fetchedPagesRef.current.has(page)) return;

            try {
                setLoadingPubs(true);
                const request = await fetch(`${Global.url}publication/feed/${page}`, {
                    headers: { 'Content-Type': 'application/json', Authorization: token }
                });
                const data = await request.json();
                if (cancelled) return;

                if (request.ok && data.status === 'success') {
                    // API returns an object (data.publications)
                    const payload = data.publications;
                    const docs =
                        Array.isArray(payload?.docs) ? payload.docs :
                            Array.isArray(payload?.publications) ? payload.publications :
                                (Array.isArray(payload) ? payload : []);

                    // Append with de-dup by _id
                    setPublications(prev => {
                        const merged = page === 1 ? docs : [...prev, ...docs];
                        const seen = new Set();
                        return merged.filter(p => {
                            const id = String(p?._id ?? p?.id ?? '');
                            if (!id || seen.has(id)) return false;
                            seen.add(id);
                            return true;
                        });
                    });

                    const totalPages = Number(payload?.totalPages ?? data.totalPages ?? 1);
                    const currentPage = Number(payload?.page ?? data.currentPage ?? page);
                    setTotalPages(totalPages);
                    setCurrentPage(currentPage);
                    setHasMore(currentPage < totalPages);

                    fetchedPagesRef.current.add(page);
                } else {
                    if (page === 1) setPublications([]);
                    setHasMore(false);
                }
            } catch (error) {
                console.error('Publications load error:', error);
                if (page === 1) setPublications([]);
                setHasMore(false);
            } finally {
                if (!cancelled) setLoadingPubs(false);
            }
        };

        fetchPage();
        return () => { cancelled = true; };
    }, [page, token]);

    return (
        <div className="max-w-3xl mx-auto px-4 py-6">
            {/* Page header */}
            <header className="mb-6">
                <h1 className="text-2xl font-semibold text-text">Timeline</h1>
            </header>

            {/* Publication list */}
            <PublicationList
                page={page}
                setPage={setPage}
                publications={publications}
                setPublications={setPublications}
                loadingPubs={loadingPubs}
                hasMore={hasMore}
                myId={myId}
            />
        </div>
    );
};