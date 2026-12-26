
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Form,
  Button,
  InputGroup,
  Alert,
  Spinner,
  ProgressBar,
} from "react-bootstrap";
import { useAuth } from "../context/AuthContext";

function Signup() {
  const navigate = useNavigate();
  const { signup } = useAuth();

  const [formData, setFormData] = useState({
    username: "",
    email: "",
    password: "",
    confirmPassword: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const getPasswordStrength = () => {
    const password = formData.password;
    let score = 0;

    if (password.length >= 6) score++;
    if (password.length >= 8) score++;
    if (/[A-Z]/.test(password)) score++;
    if (/[0-9]/.test(password)) score++;
    if (/[^A-Za-z0-9]/.test(password)) score++;

    return score;
  };

  const strength = getPasswordStrength();

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");

    const username = formData.username.trim();
    const email = formData.email.trim().toLowerCase();
    const password = formData.password;
    const confirmPassword = formData.confirmPassword;

    // Validate fields
    if (!username || !email || !password || !confirmPassword) {
      setError("All fields are required.");
      return;
    }

    if (password.length < 6) {
      setError("Password must be at least 6 characters.");
      return;
    }

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    try {
      setLoading(true);

      console.log("Signup data:", {
        username,
        email,
        passwordProvided: !!password,
      });

      // IMPORTANT: Send data as an object
      await signup({
        username,
        email,
        password,
      });

      navigate("/");
    } catch (err) {
      console.error("Signup status:", err.response?.status);
      console.error("Signup response:", err.response?.data || err);

      setError(
        err.response?.data?.message ||
        "Registration failed. Please try again."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="signup-page">
      <div className="signup-card">

        {/* LEFT SIDE */}
        <div className="signup-banner">
          <div className="signup-brand">
            <div className="brand-icon">C</div>
            <span>Connectly</span>
          </div>

          <div className="signup-banner-content">
            <span className="signup-tag">
              YOUR COMMUNITY STARTS HERE
            </span>

            <h1>
              Make connections.
              <br />
              Share your world.
            </h1>

            <p>
              Join a community where ideas, moments and
              people come together.
            </p>

            <div className="signup-preview">
              <div className="preview-avatars">
                <span>👨</span>
                <span>👩</span>
                <span>🧑</span>
                <span>👨‍🦱</span>
              </div>

              <div>
                <strong>People are waiting!</strong>
                <small>Start connecting today.</small>
              </div>
            </div>
          </div>

          <div className="signup-banner-footer">
            © 2026 Connectly. All rights reserved.
          </div>
        </div>

        {/* RIGHT SIDE */}
        <div className="signup-content">

          <div className="signup-mobile-brand">
            <div className="brand-icon">C</div>
            <span>Connectly</span>
          </div>

          <div className="signup-heading">
            <span className="signup-welcome">
              GET STARTED FOR FREE
            </span>

            <h2>Create your account</h2>

            <p>
              Fill in your details and join our community.
            </p>
          </div>

          {error && (
            <Alert
              variant="danger"
              className="signup-alert"
              dismissible
              onClose={() => setError("")}
            >
              {error}
            </Alert>
          )}

          <Form onSubmit={handleSubmit}>

            {/* USERNAME */}
            <Form.Group className="signup-field">
              <Form.Label>Username</Form.Label>

              <Form.Control
                type="text"
                name="username"
                placeholder="Choose a username"
                value={formData.username}
                onChange={handleChange}
                required
                autoComplete="username"
              />
            </Form.Group>

            {/* EMAIL */}
            <Form.Group className="signup-field">
              <Form.Label>Email address</Form.Label>

              <Form.Control
                type="email"
                name="email"
                placeholder="you@example.com"
                value={formData.email}
                onChange={handleChange}
                required
                autoComplete="email"
              />
            </Form.Group>

            {/* PASSWORD */}
            <Form.Group className="signup-field">
              <Form.Label>Password</Form.Label>

              <InputGroup>
                <Form.Control
                  type={showPassword ? "text" : "password"}
                  name="password"
                  placeholder="Create a strong password"
                  value={formData.password}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                />

                <Button
                  variant="outline-secondary"
                  className="password-toggle"
                  type="button"
                  onClick={() =>
                    setShowPassword(!showPassword)
                  }
                >
                  {showPassword ? "Hide" : "Show"}
                </Button>
              </InputGroup>

              {formData.password && (
                <div className="password-strength">
                  <ProgressBar
                    now={strength * 20}
                    variant={
                      strength <= 2
                        ? "danger"
                        : strength <= 3
                        ? "warning"
                        : "success"
                    }
                  />

                  <small>
                    {strength <= 2
                      ? "Weak password"
                      : strength <= 3
                      ? "Medium password"
                      : "Strong password"}
                  </small>
                </div>
              )}
            </Form.Group>

            {/* CONFIRM PASSWORD */}
            <Form.Group className="signup-field">
              <Form.Label>Confirm password</Form.Label>

              <InputGroup>
                <Form.Control
                  type={showConfirm ? "text" : "password"}
                  name="confirmPassword"
                  placeholder="Enter password again"
                  value={formData.confirmPassword}
                  onChange={handleChange}
                  required
                  autoComplete="new-password"
                  isInvalid={
                    formData.confirmPassword.length > 0 &&
                    formData.password !== formData.confirmPassword
                  }
                />

                <Button
                  variant="outline-secondary"
                  className="password-toggle"
                  type="button"
                  onClick={() =>
                    setShowConfirm(!showConfirm)
                  }
                >
                  {showConfirm ? "Hide" : "Show"}
                </Button>
              </InputGroup>

              {formData.confirmPassword &&
                formData.password === formData.confirmPassword && (
                  <small className="password-match">
                    ✓ Passwords match
                  </small>
                )}
            </Form.Group>

            {/* SUBMIT */}
            <Button
              type="submit"
              className="signup-submit"
              disabled={loading}
            >
              {loading ? (
                <>
                  <Spinner size="sm" className="me-2" />
                  Creating account...
                </>
              ) : (
                "Create Account →"
              )}
            </Button>
          </Form>

          <div className="signup-login-prompt">
            Already have an account?{" "}
            <Link to="/login">Log in</Link>
          </div>

          <div className="signup-bottom">
            By creating an account, you agree to use Connectly responsibly.
          </div>

        </div>
      </div>
    </div>
  );
}

export default Signup;
