import Hero from "../components/frontend/home/Hero";
import axios from "axios";
import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router";
import { Helmet } from "react-helmet-async";
import { useSiteSettings } from "../context/SiteSettingsContext";
import { FaArrowRight } from "react-icons/fa";

const Home = () => {
    const { settings } = useSiteSettings();
    const siteTitle = settings?.websiteTitle || "MERN Blog";
    const API_BASE = useMemo(
        () => import.meta.env.VITE_API_BASE_URL || "http://localhost:4000/api/v1.0.0",
        []
    );

    const BACKEND_URL = useMemo(
        () => import.meta.env.VITE_BACKEND_URL || "http://localhost:4000",
        []
    );

    const resolveImageUrl = (value) => {
        if (!value) return "";
        if (typeof value !== "string") return "";
        if (value.startsWith("http://") || value.startsWith("https://")) return value;
        if (value.startsWith("/")) return `${BACKEND_URL}${value}`;
        return `${BACKEND_URL}/uploads/${value}`;
    };

    const stripHtml = (html) => {
        if (!html) return "";
        return String(html)
            .replace(/<[^>]*>/g, " ")
            .replace(/\s+/g, " ")
            .trim();
    };

    const [posts, setPosts] = useState([]);
    const [loading, setLoading] = useState(true);

    useEffect(() => {
        (async () => {
            setLoading(true);
            const res = await axios.get(`${API_BASE}/posts`, { validateStatus: () => true });
            if (res.status >= 200 && res.status < 300) {
                setPosts(Array.isArray(res.data) ? res.data : []);
            } else {
                setPosts([]);
            }
            setLoading(false);
        })();
    }, [API_BASE]);

    const latestFour = useMemo(() => {
        const items = Array.isArray(posts) ? posts.slice() : [];
        items.sort((a, b) => {
            const aTime = a?.createdAt ? new Date(a.createdAt).getTime() : 0;
            const bTime = b?.createdAt ? new Date(b.createdAt).getTime() : 0;
            return bTime - aTime;
        });
        return items.slice(0, 4);
    }, [posts]);

    return (
        <div>
            <Helmet>
                <title>{`Home | ${siteTitle}`}</title>
            </Helmet>
            <Hero />
            <div className="container mx-auto px-5 md:px-0 py-3 md:py-6">
                <h2 className="text-2xl md:text-4xl font-bold mb-4 text-center">Latest Articles</h2>

                {loading && <p className="text-center text-stone-600">Loading...</p>}

                {!loading && latestFour.length === 0 && (
                    <p className="text-center text-stone-600">No posts found</p>
                )}

                {!loading && latestFour.length > 0 && (
                    <div className="mt-6 grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6">
                        {latestFour.map((post) => {
                            const id = post?._id || post?.id;
                            const title = post?.title || "Untitled";
                            const author = post?.author || "";
                            const createdAt = post?.createdAt
                                ? new Date(post.createdAt).toLocaleDateString()
                                : "";
                            const imageSrc = resolveImageUrl(post?.featuredImage);
                            const excerpt = stripHtml(post?.content).slice(0, 110);

                            return (
                                <div
                                    key={id || title}
                                    className="border border-stone-200 rounded-lg overflow-hidden bg-white"
                                >
                                    <div className="w-full h-40 bg-stone-100">
                                        {imageSrc ? (
                                            <img
                                                src={imageSrc}
                                                alt={title}
                                                className="w-full h-40 object-cover"
                                                loading="lazy"
                                            />
                                        ) : (
                                            <div className="w-full h-40 grid place-items-center text-stone-500">
                                                No image
                                            </div>
                                        )}
                                    </div>

                                    <div className="p-4">
                                        <h3 className="text-lg font-semibold text-stone-900 line-clamp-2">
                                            {title}
                                        </h3>
                                        <p className="mt-1 text-sm text-stone-600">
                                            {author && <span>By {author}</span>}
                                            {author && createdAt && <span> · </span>}
                                            {createdAt && <span>{createdAt}</span>}
                                        </p>
                                        {excerpt && (
                                            <p className="mt-3 text-sm text-stone-700">
                                                {excerpt}{stripHtml(post?.content).length > 110 ? "..." : ""}
                                            </p>
                                        )}

                                        {id && (
                                            <div className="mt-4">
                                                <Link
                                                    to={`/post/${id}`}
                                                    className="inline-block rounded border border-stone-400 px-3 py-1.5 text-sm hover:bg-stone-50"
                                                >
                                                    <span className="inline-flex items-center gap-2">
                                                        <span>Read more</span>
                                                        <FaArrowRight />
                                                    </span>
                                                </Link>
                                            </div>
                                        )}
                                    </div>
                                </div>
                            );
                        })}
                    </div>
                )}
            </div>
        </div>
    );
};

export default Home;