import React, { useCallback, useEffect, useState } from "react";
import { Link } from "react-router-dom";
import axios from "axios";

const API_BASE_URL = import.meta.env.VITE_BASE_URL || "http://localhost:5000";

const STATUS_STYLES = {
  approved: "bg-emerald-50 text-emerald-700 ring-emerald-600/20",
  rejected: "bg-rose-50 text-rose-700 ring-rose-600/20",
  pending: "bg-amber-50 text-amber-700 ring-amber-600/20",
};

export default function AdminArticlesPage() {
  const [articles, setArticles] = useState([]);
  const [statusFilter, setStatusFilter] = useState(""); // "" = all, pending, approved, rejected
  const [loading, setLoading] = useState(true);
  const [actionId, setActionId] = useState(null);
  const [error, setError] = useState("");
  const [feedback, setFeedback] = useState("");

  const getAuthHeaders = () => {
    const token = localStorage.getItem("token");
    return {
      Authorization: token ? `Bearer ${token}` : "",
    };
  };

  const fetchArticles = useCallback(async (isBackgroundPoll = false) => {
    try {
      if (!isBackgroundPoll) setLoading(true);
      setError("");

      const url = statusFilter
        ? `${API_BASE_URL}/articles/admin/all?status=${statusFilter}`
        : `${API_BASE_URL}/articles/admin/all`;

      const { data } = await axios.get(url, {
        headers: getAuthHeaders(),
      });

      setArticles(data?.articles || []);
    } catch (err) {
      if (!isBackgroundPoll) {
        setError(
          err.response?.data?.message || "Articles load karne mein masla aaya."
        );
      }
    } finally {
      if (!isBackgroundPoll) setLoading(false);
    }
  }, [statusFilter]);

  useEffect(() => {
    fetchArticles(false);

    // Polling har 8 seconds mein taake naye articles bina reload ke nazar aayein
    const interval = setInterval(() => {
      fetchArticles(true);
    }, 8000);

    return () => clearInterval(interval);
  }, [fetchArticles]);

  const handleStatusChange = async (articleId, nextStatus) => {
    try {
      setActionId(articleId);
      setError("");
      setFeedback("");

      let rejectionReason = "";
      if (nextStatus === "rejected") {
        const inputReason = window.prompt(
          "Rejection reason likhein (optional):",
          ""
        );
        if (inputReason === null) {
          setActionId(null);
          return;
        }
        rejectionReason = inputReason.trim();
      }

      const { data } = await axios.patch(
        `${API_BASE_URL}/articles/${articleId}/status`,
        { status: nextStatus, rejectionReason },
        { headers: getAuthHeaders() }
      );

      const updatedArticle = data?.article;

      setArticles((prev) => {
        const mapped = prev.map((item) =>
          item._id === articleId ? updatedArticle || { ...item, status: nextStatus } : item
        );
        // Agar koi specific status filter laga ho aur status change ho jaye to filter ke mutabik list update karein
        if (statusFilter && nextStatus !== statusFilter) {
          return mapped.filter((item) => item._id !== articleId);
        }
        return mapped;
      });

      setFeedback(data?.message || `Article marked as ${nextStatus}`);
    } catch (err) {
      setError(
        err.response?.data?.message || "Status update karne mein masla aaya."
      );
    } finally {
      setActionId(null);
    }
  };

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
      {/* Top Header */}
      <div className="mb-6 flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
        <div>
          <h1 className="text-2xl font-bold tracking-tight text-slate-900">
            Admin Articles Management
          </h1>
          <p className="mt-1 text-sm text-slate-500">
            Saare submitted articles dekhein, approve ya reject karein, aur detail view open karein.
          </p>
        </div>

        {/* Filter Buttons */}
        <div className="flex flex-wrap items-center gap-2">
          {[
            { label: "All", value: "" },
            { label: "Pending", value: "pending" },
            { label: "Approved", value: "approved" },
            { label: "Rejected", value: "rejected" },
          ].map((tab) => {
            const active = statusFilter === tab.value;
            return (
              <button
                key={tab.label}
                type="button"
                onClick={() => setStatusFilter(tab.value)}
                className={`rounded-xl px-3.5 py-2 text-xs font-semibold transition sm:text-sm ${
                  active
                    ? "bg-indigo-600 text-white shadow-xs"
                    : "border border-slate-200 bg-white text-slate-700 hover:bg-slate-50"
                }`}
              >
                {tab.label}
              </button>
            );
          })}
        </div>
      </div>

      {/* Alerts */}
      {error && (
        <div className="mb-5 rounded-xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-700">
          {error}
        </div>
      )}

      {feedback && (
        <div className="mb-5 rounded-xl border border-emerald-200 bg-emerald-50 px-4 py-3 text-sm text-emerald-700">
          {feedback}
        </div>
      )}

      {/* Main Content */}
      {loading ? (
        <div className="flex items-center justify-center rounded-2xl border border-slate-200 bg-white py-16">
          <div className="flex items-center gap-3 text-sm font-medium text-slate-600">
            <span className="h-5 w-5 animate-spin rounded-full border-2 border-indigo-600 border-t-transparent" />
            Loading articles...
          </div>
        </div>
      ) : articles.length === 0 ? (
        <div className="rounded-2xl border border-dashed border-slate-300 bg-white px-6 py-16 text-center">
          <div className="mx-auto mb-3 flex h-12 w-12 items-center justify-center rounded-full bg-slate-100 text-slate-500">
            <svg
              className="h-6 w-6"
              viewBox="0 0 24 24"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            >
              <path
                strokeLinecap="round"
                strokeLinejoin="round"
                d="M19.5 14.25v-2.625a3.375 3.375 0 00-3.375-3.375h-1.5A1.125 1.125 0 0113.5 7.125v-1.5a3.375 3.375 0 00-3.375-3.375H8.25m0 12.75h7.5m-7.5 3H12M10.5 2.25H5.625c-.621 0-1.125.504-1.125 1.125v17.25c0 .621.504 1.125 1.125 1.125h12.75c.621 0 1.125-.504 1.125-1.125V11.25a9 9 0 00-9-9z"
              />
            </svg>
          </div>
          <h2 className="text-base font-semibold text-slate-800">
            No articles created yet
          </h2>
          <p className="mt-1 text-sm text-slate-500">
            {statusFilter
              ? `"${statusFilter}" status ke saath abhi koi article maujood nahi hai.`
              : "Jab koi user article create karega to wo yahan show hoga."}
          </p>
        </div>
      ) : (
        <div className="overflow-hidden rounded-2xl border border-slate-200 bg-white shadow-xs">
          <div className="overflow-x-auto">
            <table className="min-w-full divide-y divide-slate-200 text-left">
              <thead className="bg-slate-50 text-xs font-semibold uppercase tracking-wider text-slate-600">
                <tr>
                  <th className="px-4 py-3.5 sm:px-6">Article</th>
                  <th className="px-4 py-3.5 sm:px-6">Author</th>
                  <th className="px-4 py-3.5 sm:px-6">Status</th>
                  <th className="px-4 py-3.5 sm:px-6">Created</th>
                  <th className="px-4 py-3.5 text-right sm:px-6">Actions</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-200 bg-white text-sm">
                {articles.map((article) => {
                  const isBusy = actionId === article._id;
                  const badgeStyle =
                    STATUS_STYLES[article.status] || STATUS_STYLES.pending;

                  return (
                    <tr
                      key={article._id}
                      className="transition hover:bg-slate-50/80"
                    >
                      {/* Title + Thumbnail */}
                      <td className="px-4 py-4 sm:px-6">
                        <div className="flex items-center gap-3.5">
                          {article.image?.url ? (
                            <img
                              src={article.image.url}
                              alt={article.title}
                              className="h-12 w-16 shrink-0 rounded-lg border border-slate-200 object-cover"
                            />
                          ) : (
                            <div className="flex h-12 w-16 shrink-0 items-center justify-center rounded-lg bg-slate-100 text-xs font-medium text-slate-400">
                              No Img
                            </div>
                          )}
                          <div className="min-w-0 max-w-xs sm:max-w-sm">
                            <p className="truncate font-semibold text-slate-900">
                              {article.title}
                            </p>
                            <p className="truncate text-xs text-slate-500">
                              {article.content}
                            </p>
                          </div>
                        </div>
                      </td>

                      {/* Author */}
                      <td className="whitespace-nowrap px-4 py-4 sm:px-6">
                        <div className="font-medium text-slate-800">
                          {article.author?.name || "Unknown User"}
                        </div>
                        <div className="text-xs text-slate-500">
                          {article.author?.email || ""}
                        </div>
                      </td>

                      {/* Status Badge */}
                      <td className="whitespace-nowrap px-4 py-4 sm:px-6">
                        <span
                          className={`inline-flex items-center rounded-full px-2.5 py-1 text-xs font-semibold capitalize ring-1 ring-inset ${badgeStyle}`}
                        >
                          {article.status}
                        </span>
                      </td>

                      {/* Created Date */}
                      <td className="whitespace-nowrap px-4 py-4 text-xs text-slate-500 sm:px-6">
                        {article.createdAt
                          ? new Date(article.createdAt).toLocaleDateString()
                          : "-"}
                      </td>

                      {/* Actions: Approve / Reject Toggle + View */}
                      <td className="whitespace-nowrap px-4 py-4 text-right sm:px-6">
                        <div className="inline-flex flex-wrap items-center justify-end gap-2">
                          {/* Approve / Reject Toggle */}
                          {article.status !== "approved" ? (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleStatusChange(article._id, "approved")
                              }
                              className="rounded-lg bg-emerald-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-emerald-700 disabled:opacity-50"
                            >
                              {isBusy ? "..." : "Approve"}
                            </button>
                          ) : (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleStatusChange(article._id, "rejected")
                              }
                              className="rounded-lg bg-rose-600 px-3 py-1.5 text-xs font-semibold text-white transition hover:bg-rose-700 disabled:opacity-50"
                            >
                              {isBusy ? "..." : "Reject"}
                            </button>
                          )}

                          {/* Agar pehle se rejected hai to Reject / Pending option bhi rakhein */}
                          {article.status === "rejected" && (
                            <button
                              type="button"
                              disabled={isBusy}
                              onClick={() =>
                                handleStatusChange(article._id, "pending")
                              }
                              className="rounded-lg border border-amber-300 bg-amber-50 px-2.5 py-1.5 text-xs font-semibold text-amber-800 transition hover:bg-amber-100 disabled:opacity-50"
                            >
                              Pending
                            </button>
                          )}

                          {/* View Detail Page Link */}
                          <Link
                            to={`/admin/dashboard/articles/${article._id}`}
                            className="rounded-lg border border-slate-300 bg-white px-3 py-1.5 text-xs font-semibold text-slate-700 transition hover:bg-slate-100"
                          >
                            View
                          </Link>
                        </div>
                      </td>
                    </tr>
                  );
                })}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
}