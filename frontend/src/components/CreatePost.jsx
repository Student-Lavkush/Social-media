import { useRef, useState } from "react";
import { Card, Form, Button, Spinner, Alert, Image } from "react-bootstrap";
import { FiImage, FiSend, FiX } from "react-icons/fi";
import { useAuth } from "../context/AuthContext";
import api from "../services/api";

const MAX_CHARS = 1000;

function CreatePost({ onPostCreated }) {
  const { user } = useAuth();
  const fileInputRef = useRef(null);

  const [content, setContent] = useState("");
  const [image, setImage] = useState(null);
  const [preview, setPreview] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");
  const [focused, setFocused] = useState(false);

  const charCount = content.length;
  const charRatio = Math.min((charCount / MAX_CHARS) * 100, 100);
  const charState =
    charCount >= 950 ? "danger" : charCount >= 800 ? "warning" : "normal";
  const canPublish = !loading && (content.trim().length > 0 || Boolean(image));

  const handleImageChange = (e) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (!file.type.startsWith("image/")) {
      setError("Please select a valid image.");
      return;
    }

    if (file.size > 5 * 1024 * 1024) {
      setError("Image size must be less than 5MB.");
      e.target.value = "";
      return;
    }

    if (preview) URL.revokeObjectURL(preview);

    setImage(file);
    setPreview(URL.createObjectURL(file));
    setError("");
  };

  const removeImage = () => {
    if (preview) URL.revokeObjectURL(preview);
    setImage(null);
    setPreview("");
    if (fileInputRef.current) fileInputRef.current.value = "";
  };

  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!content.trim() && !image) {
      setError("Please write something or select an image.");
      return;
    }

    try {
      setLoading(true);
      setError("");

      const formData = new FormData();
      formData.append("content", content);

      if (image) {
        formData.append("image", image);
      }

      const response = await api.post("/posts", formData);
      onPostCreated(response.data.post);

      setContent("");
      removeImage();
    } catch (err) {
      setError(err.response?.data?.message || "Failed to create post");
    } finally {
      setLoading(false);
    }
  };

  return (
    <Card className={`create-post-card ${focused ? "is-focused" : ""}`}>
      <Card.Body className="create-post-body">
        <div className="composer-user">
          <div className="composer-avatar" aria-hidden="true">
            {user?.username?.charAt(0).toUpperCase() || "U"}
          </div>

          <div className="composer-user-meta">
            <h6>{user?.username || "User"}</h6>
            <span>Share something with everyone</span>
          </div>
        </div>

        <Form onSubmit={handleSubmit}>
          {error && (
            <Alert
              variant="danger"
              className="composer-alert"
              dismissible
              onClose={() => setError("")}
            >
              {error}
            </Alert>
          )}

          <div className={`composer-input-wrap ${focused ? "is-focused" : ""}`}>
            <Form.Control
              as="textarea"
              className="composer-textarea"
              placeholder="What's on your mind?"
              value={content}
              onChange={(e) => setContent(e.target.value)}
              onFocus={() => setFocused(true)}
              onBlur={() => setFocused(false)}
              rows={3}
              maxLength={MAX_CHARS}
            />
          </div>

          <div className="composer-meter">
            <div className="progress-track composer-progress-track" aria-hidden="true">
              <div
                className={`progress-fill composer-progress-fill ${charState}`}
                style={{ width: `${charRatio}%` }}
              />
            </div>
            <span className={`composer-counter ${charState}`}>
              {charCount}/{MAX_CHARS}
            </span>
          </div>

          {preview && (
            <div className="image-preview-container">
              <Image
                src={preview}
                alt="Post preview"
                className="composer-image-preview"
              />

              <button
                type="button"
                className="remove-image-btn"
                onClick={removeImage}
                aria-label="Remove image"
                title="Remove image"
              >
                <FiX aria-hidden="true" />
              </button>
            </div>
          )}

          <div className="composer-actions">
            <div className="composer-tools">
              <Form.Label
                htmlFor="post-image-input"
                className="image-upload-label"
              >
                <FiImage aria-hidden="true" />
                <span>Photo</span>
              </Form.Label>

              <Form.Control
                ref={fileInputRef}
                id="post-image-input"
                type="file"
                accept="image/*"
                onChange={handleImageChange}
                className="d-none"
              />

              {image && (
                <span className="selected-image-name" title={image.name}>
                  {image.name}
                </span>
              )}
            </div>

            <Button
              type="submit"
              className={`publish-btn ${canPublish ? "is-ready" : "is-idle"}`}
              disabled={!canPublish}
            >
              {loading ? (
                <>
                  <Spinner size="sm" animation="border" className="me-2" />
                  <span>Publishing...</span>
                </>
              ) : (
                <>
                  <span>Publish Post</span>
                  <FiSend className="publish-icon" aria-hidden="true" />
                </>
              )}
            </Button>
          </div>
        </Form>
      </Card.Body>
    </Card>
  );
}

export default CreatePost;
