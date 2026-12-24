
import { useCallback, useEffect, useState } from "react";
import {
  Search,
  Bookmark,
  BookOpen,
  ArrowLeft,
  Clock3,
  ChevronRight,
  GraduationCap,
  LoaderCircle,
} from "lucide-react";
import { api } from "../services/api";

function responseData(response) {
  return response?.data ?? response;
}

export default function EducationHub() {
  const [articles, setArticles] = useState([]);
  const [categories, setCategories] = useState([]);
  const [bookmarks, setBookmarks] = useState([]);
  const [selectedArticle, setSelectedArticle] = useState(null);
  const [activeCategory, setActiveCategory] = useState("All");
  const [activeTab, setActiveTab] = useState("Explore");
  const [searchText, setSearchText] = useState("");
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");
  const [busyBookmark, setBusyBookmark] = useState("");

  const loadArticles = useCallback(async (url = "/api/education/articles") => {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(url);
      const data = responseData(response);
      setArticles(Array.isArray(data) ? data : []);
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to load articles."
      );
    } finally {
      setLoading(false);
    }
  }, []);

  const loadCategories = useCallback(async () => {
    try {
      const response = await api.get("/api/education/categories");
      const data = responseData(response);
      setCategories(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Could not load categories:", err);
    }
  }, []);

  const loadBookmarks = useCallback(async () => {
    try {
      const response = await api.get("/api/education/bookmarks");
      const data = responseData(response);
      setBookmarks(Array.isArray(data) ? data : []);
    } catch (err) {
      console.error("Could not load bookmarks:", err);
    }
  }, []);

  useEffect(() => {
    loadArticles();
    loadCategories();
    loadBookmarks();
  }, [loadArticles, loadCategories, loadBookmarks]);

  async function handleSearch(event) {
    event.preventDefault();

    const query = searchText.trim();

    setActiveCategory("All");
    setActiveTab("Explore");
    setSelectedArticle(null);

    if (!query) {
      loadArticles();
      return;
    }

    loadArticles(
      `/api/education/articles/search?q=${encodeURIComponent(query)}`
    );
  }

  async function selectCategory(category) {
    setActiveCategory(category);
    setActiveTab("Explore");
    setSelectedArticle(null);
    setSearchText("");

    if (category === "All") {
      loadArticles();
    } else {
      loadArticles(
        `/api/education/categories/${encodeURIComponent(category)}`
      );
    }
  }

  async function openArticle(article) {
    setLoading(true);
    setError("");

    try {
      const response = await api.get(
        `/api/education/articles/${encodeURIComponent(article.slug)}`
      );

      setSelectedArticle(responseData(response));
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to open this article."
      );
    } finally {
      setLoading(false);
    }
  }

  async function toggleBookmark(article) {
    setBusyBookmark(article.id);
    setError("");

    const alreadySaved = bookmarks.some(
      (item) => item.article?.id === article.id
    );

    try {
      if (alreadySaved) {
        await api.delete(`/api/education/bookmarks/${article.id}`);
      } else {
        await api.post(`/api/education/bookmarks/${article.id}`);
      }

      await loadBookmarks();
    } catch (err) {
      setError(
        err?.response?.data?.message ||
        err?.message ||
        "Unable to update bookmark."
      );
    } finally {
      setBusyBookmark("");
    }
  }

  const visibleArticles = activeTab === "Saved"
    ? bookmarks.map((item) => item.article).filter(Boolean)
    : articles;

  const isBookmarked = (articleId) =>
    bookmarks.some((item) => item.article?.id === articleId);

  if (selectedArticle) {
    return (
      <main className="education-page">
        <button
          className="education-back"
          onClick={() => setSelectedArticle(null)}
        >
          <ArrowLeft size={16} />
          Back to articles
        </button>

        <article className="education-reading">
          {selectedArticle.coverImageUrl && (
            <img
              className="education-reading-image"
              src={selectedArticle.coverImageUrl}
              alt={selectedArticle.title}
            />
          )}

          <div className="education-reading-content">
            <span className="education-eyebrow">
              {selectedArticle.category || "WELLNESS"}
            </span>

            <h1>{selectedArticle.title}</h1>

            <p className="education-reading-summary">
              {selectedArticle.summary}
            </p>

            <div className="education-reading-meta">
              <span>{selectedArticle.author || "HerHarmony Editorial Team"}</span>
              <span>
                <Clock3 size={14} />
                {selectedArticle.readingTimeMinutes || 5} min read
              </span>
            </div>

            <div className="education-article-body">
              {selectedArticle.content}
            </div>

            {selectedArticle.tags?.length > 0 && (
              <div className="education-tags">
                {selectedArticle.tags.map((tag) => (
                  <span key={tag}>#{tag}</span>
                ))}
              </div>
            )}
          </div>
        </article>
      </main>
    );
  }

  return (
    <main className="education-page">
      <section className="education-hero">
        <div className="education-hero-copy">
          <span className="education-eyebrow">
            KNOWLEDGE IS SELF-CARE
          </span>

          <h1>
            Learn about
            <br />
            <em>your wellbeing.</em>
          </h1>

          <p>
            Thoughtful guidance and approachable knowledge to help
            you understand your body, mind, and everyday health.
          </p>

          <div className="education-hero-note">
            <GraduationCap size={19} />
            <span>A little knowledge can make a meaningful difference.</span>
          </div>
        </div>

        <div className="education-hero-art">
          <BookOpen size={65} strokeWidth={0.9} />
          <span>Read. Understand. Flourish.</span>
        </div>
      </section>

      {error && (
        <div className="education-error" role="alert">
          {error}
        </div>
      )}

      <section className="education-library">
        <div className="education-library-heading">
          <div>
            <span className="education-eyebrow">THE HERHARMONY LIBRARY</span>
            <h2>Explore and discover</h2>
          </div>

          <div className="education-tabs">
            <button
              className={activeTab === "Explore" ? "active" : ""}
              onClick={() => {
                setActiveTab("Explore");
                selectCategory("All");
              }}
            >
              Explore
            </button>

            <button
              className={activeTab === "Saved" ? "active" : ""}
              onClick={() => {
                setActiveTab("Saved");
                setSelectedArticle(null);
                loadBookmarks();
              }}
            >
              <Bookmark size={14} />
              Saved ({bookmarks.length})
            </button>
          </div>
        </div>

        {activeTab === "Explore" && (
          <>
            <form className="education-search" onSubmit={handleSearch}>
              <Search size={18} />
              <input
                type="search"
                placeholder="Search articles, topics, or keywords..."
                value={searchText}
                onChange={(event) => setSearchText(event.target.value)}
              />
              <button type="submit">Search</button>
            </form>

            <div className="education-categories">
              <button
                className={activeCategory === "All" ? "active" : ""}
                onClick={() => selectCategory("All")}
              >
                All topics
              </button>

              {categories.map((category) => (
                <button
                  key={category}
                  className={activeCategory === category ? "active" : ""}
                  onClick={() => selectCategory(category)}
                >
                  {category}
                </button>
              ))}
            </div>
          </>
        )}

        <div className="education-results-heading">
          <h3>{activeTab === "Saved" ? "Your saved reading" : "Latest reads"}</h3>
          <span>{visibleArticles.length} articles</span>
        </div>

        {loading ? (
          <div className="education-loading">
            <LoaderCircle size={22} className="education-spinner" />
            Loading your library...
          </div>
        ) : visibleArticles.length === 0 ? (
          <div className="education-empty">
            <BookOpen size={30} />
            <h3>No articles found</h3>
            <p>
              {activeTab === "Saved"
                ? "Your bookmarked articles will appear here."
                : "Try another search or choose a different category."}
            </p>
          </div>
        ) : (
          <div className="education-grid">
            {visibleArticles.map((article) => (
              <article className="education-card" key={article.id}>
                <button
                  className="education-card-image"
                  onClick={() => openArticle(article)}
                  aria-label={`Read ${article.title}`}
                >
                  {article.coverImageUrl ? (
                    <img src={article.coverImageUrl} alt="" />
                  ) : (
                    <div className="education-image-placeholder">
                      <BookOpen size={35} />
                    </div>
                  )}
                </button>

                <div className="education-card-content">
                  <div className="education-card-topline">
                    <span>{article.category || "Wellness"}</span>
                    <button
                      className={
                        isBookmarked(article.id) ? "saved" : ""
                      }
                      onClick={() => toggleBookmark(article)}
                      disabled={busyBookmark === article.id}
                      aria-label={
                        isBookmarked(article.id)
                          ? "Remove bookmark"
                          : "Save article"
                      }
                    >
                      <Bookmark size={17} />
                    </button>
                  </div>

                  <button
                    className="education-card-title"
                    onClick={() => openArticle(article)}
                  >
                    {article.title}
                  </button>

                  <p>{article.summary}</p>

                  <div className="education-card-footer">
                    <span>
                      <Clock3 size={13} />
                      {article.readingTimeMinutes || 5} min read
                    </span>

                    <button onClick={() => openArticle(article)}>
                      Read article <ChevronRight size={14} />
                    </button>
                  </div>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </main>
  );
}
