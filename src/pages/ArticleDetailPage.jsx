import React, { useEffect, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

const STATUS_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  rejected: "bg-rose-50 text-rose-700 ring-rose-600/20",
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
};

export default function ArticleDetailPage() {
  const { id } = useParams();
  const navigate = useNavigate();

  const [article, setArticle] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    const fetchArticleDetail = async () => {
      try {
        setLoading(true);
        setError("");

        const token = localStorage.getItem("token");
        const { data } = await axios.get(`${API_BASE_URL}/articles/${id}`, {
          headers: token ? { Authorization: `Bearer ${token}` } : {},
        });

        setArticle(data?.article || null);
      } catch (err) {
        setError(
          err.response?.data?.message || "Article ki details load nahi ho sakein."
        );
      } finally {
        setLoading(false);
      }
    };

    if (id) fetchArticleDetail();
  }, [id]);

  return (
    <div className="mx-auto max-w-4xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Back Navigation */}
      <div className="mb-6 flex items-center justify-between gap-4">
        <button
          type="button"
          onClick={() => navigate(-1)}
          className="inline-flex items-center gap-2 rounded-xl border border-slate-200 bg-white px-3.5 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50"
        >
          <span>← Back</span>
        </button>

        <Link
          to="/articles"
          className="text-sm font-medium text-indigo-600 hover:underline"
        >
          All Articles
        </Link>
      </div>

      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-20">
          <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            Loading article details...
          </div>
        </div>
      ) : error ? (
        <div className="rounded-2xl border border-rose-200 bg-rose-50 p-6 text-center">
          <p className="text-sm font-medium text-rose-700">{error}</p>
        </div>
      ) : !article ? (
        <div className="rounded-2xl border border-slate-200 bg-white p-8 text-center text-sm text-slate-500">
          Article nahi mila.
        </div>
      ) : (
        <article className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          {/* Cover Image */}
          {article.image?.url && (
            <div className="aspect-video w-full overflow-hidden bg-slate-100">
              <img
                src={article.image.url}
                alt={article.title}
                className="h-full w-full object-cover"
              />
            </div>
          )}

          {/* Body */}
          <div className="p-6 sm:p-8">
            <div className="mb-4 flex flex-wrap items-center justify-between gap-3">
              <span
                className={`inline-flex items-center rounded-full px-3 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${
                  STATUS_STYLES[article.status] || STATUS_STYLES.pending
                }`}
              >
                {article.status}
              </span>

              <span className="text-xs text-slate-500">
                {article.createdAt
                  ? `Published on ${new Date(article.createdAt).toLocaleDateString()}`
                  : ""}
              </span>
            </div>

            <h1 className="text-2xl font-bold tracking-tight text-slate-900 sm:text-3xl">
              {article.title}
            </h1>

            {/* Author Info */}
            <div className="mt-4 flex items-center gap-3 border-y border-slate-100 py-4">
              <div className="flex h-10 w-10 items-center justify-center rounded-full bg-indigo-100 text-sm font-bold text-indigo-700">
                {(article.author?.name || "U").charAt(0).toUpperCase()}
              </div>
              <div>
                <p className="text-sm font-semibold text-slate-900">
                  {article.author?.name || "Unknown Author"}
                </p>
                {article.author?.email && (
                  <p className="text-xs text-slate-500">{article.author.email}</p>
                )}
              </div>
            </div>

            {/* Rejection Reason (if rejected) */}
            {article.status === "rejected" && article.rejectionReason && (
              <div className="mt-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
                <span className="font-semibold">Rejection Reason: </span>
                {article.rejectionReason}
              </div>
            )}

            {/* Full Content */}
            <div className="mt-6 whitespace-pre-line text-base leading-relaxed text-slate-700">
              {article.content}
            </div>
          </div>
        </article>
      )}
    </div>
  );
}