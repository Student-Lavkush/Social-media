import { useEffect, useMemo, useState } from "react";
import { Link } from "react-router-dom";
import { Card, Alert, Button, Form } from "react-bootstrap";
import {
  FiHome,
  FiCheckSquare,
  FiVolume2,
  FiUsers,
  FiAward,
  FiMessageCircle,
  FiSearch,
  FiRefreshCw,
  FiEdit3,
  FiHeart,
  FiChevronRight,
  FiStar,
  FiX,
  FiInbox,
} from "react-icons/fi";
import api from "../services/api";
import { useAuth } from "../context/AuthContext";
import Navbar from "../components/Navbar";
import CreatePost from "../components/CreatePost";
import PostCard from "../components/PostCard";

const filters = ["All Posts", "For You", "Most Liked", "Most Commented"];

function PostSkeleton() {
  return (
    <div className="post-skeleton" aria-hidden="true">
      <div className="skeleton-header">
        <div className="skeleton-circle" />
        <div className="skeleton-meta">
          <div className="skeleton-line skeleton-line-short" />
          <div className="skeleton-line skeleton-line-xshort" />
        </div>
      </div>
      <div className="skeleton-line" />
      <div className="skeleton-line skeleton-line-med" />
      <div className="skeleton-actions">
        <div className="skeleton-pill" />
        <div className="skeleton-pill" />
        <div className="skeleton-pill" />
      </div>
    </div>
  );
}

function Home() {
  const [posts, setPosts] = useState([]);
  const [loading, setLoading] = useState(true);
  const [loadingMore, setLoadingMore] = useState(false);
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [error, setError] = useState("");
  const [search, setSearch] = useState("");
  const [activeFilter, setActiveFilter] = useState("All Posts");
  const { user } = useAuth();

  const fetchPosts = async () => {
    try {
      setError("");
      setLoading(true);
      const response = await api.get("/posts");
      const data = response.data;
      setPosts(Array.isArray(data) ? data : data.posts || []);
      setCurrentPage(1);
      setTotalPages(Array.isArray(data) ? 1 : data.totalPages || 1);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load posts");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    let active = true;

    const loadInitialPosts = async () => {
      try {
        const response = await api.get("/posts");
        const data = response.data;
        if (active) {
          setError("");
          setPosts(Array.isArray(data) ? data : data.posts || []);
          setCurrentPage(1);
          setTotalPages(Array.isArray(data) ? 1 : data.totalPages || 1);
        }
      } catch (err) {
        if (active) {
          setError(err.response?.data?.message || "Unable to load posts");
        }
      } finally {
        if (active) {
          setLoading(false);
        }
      }
    };

    loadInitialPosts();
    return () => {
      active = false;
    };
  }, []);

  const loadMorePosts = async () => {
    if (loadingMore || currentPage >= totalPages) return;

    const nextPage = currentPage + 1;
    try {
      setLoadingMore(true);
      setError("");
      const response = await api.get("/posts", {
        params: { page: nextPage },
      });
      const data = response.data;
      const nextPosts = Array.isArray(data) ? data : data.posts || [];
      const fetchedPage = Array.isArray(data)
        ? nextPage
        : data.currentPage || nextPage;

      setPosts((items) => {
        const existingIds = new Set(items.map((post) => post._id));
        return [
          ...items,
          ...nextPosts.filter((post) => !existingIds.has(post._id)),
        ];
      });
      setCurrentPage(fetchedPage);
      setTotalPages(Array.isArray(data) ? fetchedPage : data.totalPages || fetchedPage);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to load more posts");
    } finally {
      setLoadingMore(false);
    }
  };

  const addNewPost = (newPost) => setPosts((items) => [newPost, ...items]);
  const updatePost = (updatedPost) =>
    setPosts((items) =>
      items.map((post) => (post._id === updatedPost._id ? updatedPost : post))
    );
  const removePost = (postId) =>
    setPosts((items) => items.filter((post) => post._id !== postId));

  // Real progress computed strictly from live backend posts & current user
  const { hasPosted, hasInteracted, completedGoals, goalProgress } = useMemo(() => {
    const uid = String(user?.id || "");
    const posted = Boolean(
      uid && posts.some((post) => String(post.user?._id || post.user) === uid)
    );
    const interacted = Boolean(
      uid &&
        posts.some((post) => {
          const liked = (post.likes || []).some(
            (like) => String(like.user?._id || like.user) === uid
          );
          const commented = (post.comments || []).some(
            (comment) => String(comment.user?._id || comment.user) === uid
          );
          return liked || commented;
        })
    );
    const count = (posted ? 1 : 0) + (interacted ? 1 : 0);
    return {
      hasPosted: posted,
      hasInteracted: interacted,
      completedGoals: count,
      goalProgress: (count / 2) * 100,
    };
  }, [posts, user?.id]);

  const visiblePosts = useMemo(() => {
    const query = search.trim().toLowerCase();
    let result = posts.filter((post) => {
      const author = post.user?.username || "";
      return (
        !query || `${post.content || ""} ${author}`.toLowerCase().includes(query)
      );
    });
    if (activeFilter === "For You") {
      result = result.filter(
        (post) => String(post.user?._id || post.user) !== String(user?.id)
      );
    } else if (activeFilter === "Most Liked") {
      result = [...result].sort(
        (a, b) => (b.likes?.length || 0) - (a.likes?.length || 0)
      );
    } else if (activeFilter === "Most Commented") {
      result = [...result].sort(
        (a, b) => (b.comments?.length || 0) - (a.comments?.length || 0)
      );
    }
    return result;
  }, [posts, search, activeFilter, user?.id]);

  return (
    <>
      <Navbar />
      <main className="home-page">
        <div className="app-container home-container">
          <div className="social-page-heading">
            <div>
              <span className="eyebrow">YOUR COMMUNITY</span>
              <h1>Social</h1>
              <p>Discover what your community is sharing.</p>
            </div>
            <div className="social-heading-mark" aria-hidden="true">
              <FiStar />
            </div>
          </div>
          <section
            className="daily-rewards-card"
            aria-label="Daily social activity"
          >
            <div className="rewards-topline">
              <div className="rewards-coin" aria-hidden="true">
                <FiStar />
              </div>
              <div className="rewards-heading">
                <h2>Daily Social Goals</h2>
                <p>Build your community, one post at a time</p>
              </div>
              <span className="rewards-tag">{completedGoals}/2 Done</span>
            </div>

            <div className="rewards-progress-wrap">
              <div className="progress-track rewards-progress-track" aria-hidden="true">
                <div
                  className="progress-fill rewards-progress-fill"
                  style={{ width: `${goalProgress}%` }}
                />
              </div>
            </div>

            <div className="reward-goals">
              <div
                className={`reward-goal reward-goal-post ${
                  hasPosted ? "is-complete" : ""
                }`}
              >
                <span className="reward-icon" aria-hidden="true">
                  <FiEdit3 />
                </span>
                <div className="reward-goal-text">
                  <strong>Share your first post</strong>
                  <small>
                    {hasPosted
                      ? "Completed — thanks for sharing!"
                      : "Start a conversation with the community"}
                  </small>
                </div>
                <FiChevronRight className="reward-arrow" aria-hidden="true" />
              </div>

              <div
                className={`reward-goal ${hasInteracted ? "is-complete" : ""}`}
              >
                <span className="reward-icon reward-heart" aria-hidden="true">
                  <FiHeart />
                </span>
                <div className="reward-goal-text">
                  <strong>Like &amp; comment on posts</strong>
                  <small>
                    {hasInteracted
                      ? "Completed — great engagement!"
                      : "Support other community members"}
                  </small>
                </div>
                <FiChevronRight className="reward-arrow" aria-hidden="true" />
              </div>
            </div>
          </section>

          <section className="create-post-section">
            <div className="section-heading">
              <div>
                <h2>Create Post</h2>
                <p>What&apos;s on your mind today?</p>
              </div>
              <span className="section-icon" aria-hidden="true">
                <FiEdit3 />
              </span>
            </div>
            <CreatePost onPostCreated={addNewPost} />
          </section>

          <div className="feed-title">
            <div>
              <h2>Community Feed</h2>
              <p>
                {loading
                  ? "Fetching latest posts..."
                  : `${visiblePosts.length} ${
                      visiblePosts.length === 1 ? "post" : "posts"
                    } available`}
              </p>
            </div>
            <Button
              variant="light"
              className="refresh-btn"
              onClick={fetchPosts}
              disabled={loading || loadingMore}
            >
              <FiRefreshCw className={loading ? "is-spinning" : ""} aria-hidden="true" />
              <span>Refresh</span>
            </Button>
          </div>

          <div className="post-filters" role="tablist" aria-label="Filter posts">
            {filters.map((filter) => (
              <button
                key={filter}
                type="button"
                role="tab"
                aria-selected={activeFilter === filter}
                className={`filter-tab ${
                  activeFilter === filter ? "active" : ""
                }`}
                onClick={() => setActiveFilter(filter)}
              >
                {filter}
              </button>
            ))}
          </div>

          {error && (
            <Alert variant="danger" className="home-alert">
              {error}
              <Button variant="link" onClick={fetchPosts} className="p-0 ms-2">
                Try again
              </Button>
            </Alert>
          )}

          {loading ? (
            <div className="posts-list" aria-busy="true" aria-label="Loading posts">
              <PostSkeleton />
              <PostSkeleton />
            </div>
          ) : visiblePosts.length === 0 ? (
            <Card className="feed-state-card">
              <Card.Body className="text-center py-5">
                <div className="empty-feed-icon" aria-hidden="true">
                  <FiInbox />
                </div>
                <h5>{search ? "No matching posts" : "No posts yet!"}</h5>
                <p>
                  {search
                    ? "Try another name or keyword."
                    : "Be the first to share something with the Connectly community."}
                </p>
              </Card.Body>
            </Card>
          ) : (
            <div className="posts-list tab-transition" key={activeFilter}>
              {visiblePosts.map((post) => (
                <PostCard
                  key={post._id}
                  post={post}
                  currentUser={user}
                  onPostUpdated={updatePost}
                  onPostDeleted={removePost}
                />
              ))}
            </div>
          )}

          {!loading && currentPage < totalPages && (
            <div className="text-center mt-4">
              <Button
                variant="light"
                className="refresh-btn"
                onClick={loadMorePosts}
                disabled={loadingMore}
              >
                {loadingMore ? "Loading..." : "Load more posts"}
              </Button>
            </div>
          )}

          <footer className="feed-footer">
            Made with ❤️ for the Connectly community
          </footer>
        </div>
      </main>
    </>
  );
}

export default Home;
