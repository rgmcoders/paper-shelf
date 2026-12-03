import React, { useState } from "react";
import AddArticleButton from "../components/dashboard/AddArticleButton";

export default function ArticlesPage() {
  const [myArticles, setMyArticles] = useState([]);

  const handleArticleCreated = (newArticle) => {
    // User ke "My Articles" state mein naya pending article foran add ho jayega
    setMyArticles((prev) => [newArticle, ...prev]);
  };

  return (
    <div className="mx-auto max-w-6xl px-4 py-8">
      <div className="flex flex-wrap items-center justify-between gap-4">
        <h1 className="text-2xl font-bold text-slate-900">Articles</h1>
        <AddArticleButton onArticleCreated={handleArticleCreated} />
      </div>
    </div>
  );
}