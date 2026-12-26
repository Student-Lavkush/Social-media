import { useEffect, useRef, useState } from "react";
import { Card, Button, Form, Image, Spinner, Alert } from "react-bootstrap";
import { FaHeart, FaRegHeart } from "react-icons/fa";
import {
  FiCheck,
  FiCopy,
  FiGlobe,
  FiMessageCircle,
  FiSend,
  FiShare2,
  FiTrash2,
} from "react-icons/fi";
import api from "../services/api";

function PostCard({ post, currentUser, onPostUpdated, onPostDeleted }) {
  const [commentText, setCommentText] = useState("");
  const [loading, setLoading] = useState(false);
  const [likeLoading, setLikeLoading] = useState(false);
  const [heartBurst, setHeartBurst] = useState(false);
  const [shareOpen, setShareOpen] = useState(false);
  const [copied, setCopied] = useState(false);
  const [error, setError] = useState("");
  const shareRef = useRef(null);
  const burstTimerRef = useRef(null);
  const copyTimerRef = useRef(null);

  const likes = post.likes || [];
  const comments = post.comments || [];

  const isLiked = likes.some(
    (like) => String(like.user?._id || like.user) === String(currentUser?.id)
  );

  const isOwner =
    String(post.user?._id || post.user) === String(currentUser?.id);

  const username = post.user?.username || "User";

  useEffect(() => {
    const handleOutside = (event) => {
      if (shareRef.current && !shareRef.current.contains(event.target)) {
        setShareOpen(false);
      }
    };
    const handleEscape = (event) => {
      if (event.key === "Escape") setShareOpen(false);
    };
    document.addEventListener("mousedown", handleOutside);
    document.addEventListener("keydown", handleEscape);
    return () => {
      document.removeEventListener("mousedown", handleOutside);
      document.removeEventListener("keydown", handleEscape);
      clearTimeout(burstTimerRef.current);
      clearTimeout(copyTimerRef.current);
    };
  }, []);

  const formatDate = (date) => {
    if (!date) return "";
    return new Date(date).toLocaleString([], {
      dateStyle: "medium",
      timeStyle: "short",
    });
  };

  const handleLike = async () => {
    if (likeLoading) return;

    const willLike = !isLiked;
    if (willLike) {
      setHeartBurst(true);
      clearTimeout(burstTimerRef.current);
      burstTimerRef.current = setTimeout(() => setHeartBurst(false), 520);
    }

    try {
      setLikeLoading(true);
      setError("");

      const response = await api.post(`/posts/${post._id}/like`);

      const updatedLikes = response.data.liked
        ? [
            ...likes,
            {
              user: currentUser.id,
              username: currentUser.username,
            },
          ]
        : likes.filter(
            (like) =>
              String(like.user?._id || like.user) !== String(currentUser.id)
          );

      onPostUpdated({
        ...post,
        likes: updatedLikes,
      });
    } catch (err) {
      setError(err.response?.data?.message || "Unable to like post");
    } finally {
      setLikeLoading(false);
    }
  };

  const handleCopyPost = async () => {
    const shareUrl = `${window.location.origin}/#post-${post._id}`;
    const text = post.content
      ? `${username} on Connectly: "${post.content}"\n${shareUrl}`
      : `${username} shared a post on Connectly: ${shareUrl}`;

    try {
      await navigator.clipboard.writeText(text);
    } catch {
      const textarea = document.createElement("textarea");
      textarea.value = text;
      document.body.appendChild(textarea);
      textarea.select();
      document.execCommand("copy");
      document.body.removeChild(textarea);
    }

    setCopied(true);
    clearTimeout(copyTimerRef.current);
    copyTimerRef.current = setTimeout(() => {
      setCopied(false);
      setShareOpen(false);
    }, 1400);
  };

  const handleNativeShare = async () => {
    const shareUrl = `${window.location.origin}/#post-${post._id}`;
    if (navigator.share) {
      try {
        await navigator.share({
          title: `Post by ${username} on Connectly`,
          text: post.content || `Check out this post by ${username}`,
          url: shareUrl,
        });
        setShareOpen(false);
        return;
      } catch {
        // User cancelled or share unavailable — fall through silently
        return;
      }
    }
    await handleCopyPost();
  };

  const handleComment = async (e) => {
    e.preventDefault();
    if (!commentText.trim() || loading) return;

    try {
      setLoading(true);
      setError("");

      const response = await api.post(`/posts/${post._id}/comment`, {
        text: commentText.trim(),
      });

      const newComment = response.data.comment || {
        user: currentUser.id,
        username: currentUser.username,
        text: commentText.trim(),
        createdAt: new Date().toISOString(),
      };

      onPostUpdated({
        ...post,
        comments: [...comments, newComment],
      });

      setCommentText("");
    } catch (err) {
      setError(err.response?.data?.message || "Unable to add comment");
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    const confirmed = window.confirm(
      "Are you sure you want to delete this post?"
    );
    if (!confirmed) return;

    try {
      setError("");
      await api.delete(`/posts/${post._id}`);
      onPostDeleted(post._id);
    } catch (err) {
      setError(err.response?.data?.message || "Unable to delete post");
    }
  };

  return (
    <Card className="social-post-card" id={`post-${post._id}`}>
      <Card.Body className="post-card-body">
        {/* POST HEADER */}
        <div className="social-post-header">
          <div className="post-user-details">
            <div className="post-avatar" aria-hidden="true">
              {username.charAt(0).toUpperCase()}
            </div>

            <div className="post-user-meta">
              <h6>{username}</h6>
              <small className="post-meta-line">
                <FiGlobe aria-hidden="true" />
                <span>Public</span>
                <span aria-hidden="true">·</span>
                <span>{formatDate(post.createdAt)}</span>
              </small>
            </div>
          </div>

          {isOwner && (
            <button
              type="button"
              className="post-delete-btn"
              onClick={handleDelete}
              aria-label="Delete post"
              title="Delete post"
            >
              <FiTrash2 aria-hidden="true" />
              <span className="post-delete-label">Delete</span>
            </button>
          )}
        </div>

        {/* POST CONTENT */}
        {post.content && (
          <p className="social-post-content">{post.content}</p>
        )}

        {/* POST IMAGE */}
        {post.image && (
          <div className="social-post-image-wrapper">
            <Image
              src={post.image}
              alt={`Post by ${username}`}
              className="social-post-image"
              loading="lazy"
            />
          </div>
        )}

        {/* LIKE AND COMMENT COUNTS */}
        <div className="post-stats">
          <span className="post-stat-item">
            <FaHeart className="stat-heart-icon" aria-hidden="true" />
            <span>
              {likes.length} {likes.length === 1 ? "Like" : "Likes"}
            </span>
          </span>
          <span className="post-stat-item">
            <FiMessageCircle aria-hidden="true" />
            <span>
              {comments.length} {comments.length === 1 ? "Comment" : "Comments"}
            </span>
          </span>
        </div>

        {/* ACTION BUTTONS */}
        <div className="post-action-buttons">
          <button
            type="button"
            className={`post-action-btn post-like-btn ${
              isLiked ? "active-like" : ""
            } ${heartBurst ? "is-bursting" : ""}`}
            onClick={handleLike}
            disabled={likeLoading}
            aria-pressed={isLiked}
          >
            {likeLoading ? (
              <Spinner size="sm" animation="border" />
            ) : (
              <>
                <span className="heart-icon-wrap" aria-hidden="true">
                  {isLiked ? <FaHeart /> : <FaRegHeart />}
                </span>
                <span>{isLiked ? "Liked" : "Like"}</span>
              </>
            )}
          </button>

          <button
            type="button"
            className="post-action-btn post-comment-btn"
            onClick={() =>
              document.getElementById(`comment-${post._id}`)?.focus()
            }
          >
            <FiMessageCircle aria-hidden="true" />
            <span>Comment</span>
          </button>

          <div className="share-menu-wrapper" ref={shareRef}>
            <button
              type="button"
              className={`post-action-btn post-share-btn ${
                shareOpen ? "is-open" : ""
              } ${copied ? "is-copied" : ""}`}
              onClick={() => setShareOpen((prev) => !prev)}
              aria-expanded={shareOpen}
              aria-haspopup="menu"
            >
              {copied ? (
                <>
                  <FiCheck aria-hidden="true" />
                  <span>Copied!</span>
                </>
              ) : (
                <>
                  <FiShare2 aria-hidden="true" />
                  <span>Share</span>
                </>
              )}
            </button>

            {shareOpen && (
              <div className="share-dropdown-menu" role="menu">
                <button
                  type="button"
                  className="nav-dropdown-item"
                  role="menuitem"
                  onClick={handleCopyPost}
                >
                  {copied ? <FiCheck aria-hidden="true" /> : <FiCopy aria-hidden="true" />}
                  <span>{copied ? "Link copied!" : "Copy post link"}</span>
                </button>
                <button
                  type="button"
                  className="nav-dropdown-item"
                  role="menuitem"
                  onClick={handleNativeShare}
                >
                  <FiShare2 aria-hidden="true" />
                  <span>Share post...</span>
                </button>
              </div>
            )}
          </div>
        </div>

        {error && (
          <Alert
            variant="danger"
            className="post-error"
            dismissible
            onClose={() => setError("")}
          >
            {error}
          </Alert>
        )}

        {/* COMMENTS */}
        <div className="social-comments-section">
          {comments.length > 0 && (
            <div className="comments-list">
              {comments.map((comment, index) => (
                <div className="social-comment" key={comment._id || index}>
                  <div className="comment-avatar" aria-hidden="true">
                    {(comment.username || "U").charAt(0).toUpperCase()}
                  </div>

                  <div className="comment-bubble">
                    <strong>{comment.username || "User"}</strong>
                    <p>{comment.text}</p>
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* COMMENT INPUT */}
          <Form onSubmit={handleComment} className="social-comment-form">
            <div className="comment-avatar current-avatar" aria-hidden="true">
              {(currentUser?.username || "U").charAt(0).toUpperCase()}
            </div>

            <Form.Control
              id={`comment-${post._id}`}
              type="text"
              placeholder="Write a comment..."
              value={commentText}
              onChange={(e) => setCommentText(e.target.value)}
              maxLength={500}
            />

            <Button
              type="submit"
              className="comment-send-btn"
              disabled={loading || !commentText.trim()}
              aria-label="Send comment"
            >
              {loading ? (
                <Spinner size="sm" animation="border" />
              ) : (
                <>
                  <FiSend aria-hidden="true" />
                  <span className="send-btn-text">Send</span>
                </>
              )}
            </Button>
          </Form>
        </div>
      </Card.Body>
    </Card>
  );
}

export default PostCard;
