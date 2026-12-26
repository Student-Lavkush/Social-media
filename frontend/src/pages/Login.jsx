
import { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import {
  Container,
  Row,
  Col,
  Card,
  Form,
  Button,
  Alert,
  Spinner,
  InputGroup,
} from "react-bootstrap";
import {
  FaUsers,
  FaEye,
  FaEyeSlash,
  FaEnvelope,
  FaLock,
  FaArrowRight,
} from "react-icons/fa";
import { useAuth } from "../context/AuthContext";

function Login() {
  const [form, setForm] = useState({
    email: "",
    password: "",
  });

  const [showPassword, setShowPassword] = useState(false);
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);

  const { login } = useAuth();
  const navigate = useNavigate();

  const handleChange = (e) => {
    setForm({
      ...form,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setError("");
    setLoading(true);

    try {
      await login(form);
      navigate("/");
    } catch (err) {
      setError(
        err.response?.data?.message ||
        "Unable to login. Please check your credentials."
      );
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="login-wrapper">
      <Container fluid className="login-container">
        <Row className="login-row shadow-lg">

          {/* Left branding panel */}
          <Col lg={6} className="login-left">
            <div className="brand">
              <div className="brand-logo">
                <FaUsers />
              </div>
              <span>Connectly</span>
            </div>

            <div className="left-content">
              <span className="left-tag">
                YOUR SOCIAL SPACE
              </span>

              <h1>
                Share your world.
                <br />
                <span>Find your people.</span>
              </h1>

              <p>
                Connect with friends, share your thoughts,
                discover new stories and build meaningful
                connections every day.
              </p>

              <div className="community-card">
                <div className="community-icons">
                  <span>L</span>
                  <span>A</span>
                  <span>R</span>
                  <span>+</span>
                </div>

                <div>
                  <h6>Join the community</h6>
                  <small>Share moments that matter.</small>
                </div>
              </div>
            </div>

            <div className="left-footer">
              © 2026 Connectly · Made for everyone
            </div>
          </Col>

          {/* Right login panel */}
          <Col lg={6} className="login-right">
            <Card className="login-form-card border-0">
              <Card.Body>
                <div className="mobile-brand">
                  <FaUsers /> Connectly
                </div>

                <div className="form-heading">
                  <span>WELCOME BACK</span>
                  <h2>Sign in to Connectly</h2>
                  <p>
                    Enter your details to access your account.
                  </p>
                </div>

                {error && (
                  <Alert
                    variant="danger"
                    dismissible
                    onClose={() => setError("")}
                  >
                    {error}
                  </Alert>
                )}

                <Form onSubmit={handleSubmit}>
                  <Form.Group className="mb-4">
                    <Form.Label>Email address</Form.Label>

                    <InputGroup className="custom-input">
                      <InputGroup.Text>
                        <FaEnvelope />
                      </InputGroup.Text>

                      <Form.Control
                        type="email"
                        name="email"
                        placeholder="name@example.com"
                        value={form.email}
                        onChange={handleChange}
                        autoComplete="email"
                        required
                      />
                    </InputGroup>
                  </Form.Group>

                  <Form.Group className="mb-3">
                    <Form.Label>Password</Form.Label>

                    <InputGroup className="custom-input">
                      <InputGroup.Text>
                        <FaLock />
                      </InputGroup.Text>

                      <Form.Control
                        type={showPassword ? "text" : "password"}
                        name="password"
                        placeholder="Enter your password"
                        value={form.password}
                        onChange={handleChange}
                        autoComplete="current-password"
                        required
                      />

                      <Button
                        variant="light"
                        className="password-button"
                        type="button"
                        onClick={() =>
                          setShowPassword(!showPassword)
                        }
                        aria-label={
                          showPassword ? "Hide password" : "Show password"
                        }
                      >
                        {showPassword ? <FaEyeSlash /> : <FaEye />}
                      </Button>
                    </InputGroup>
                  </Form.Group>

                  <div className="login-options">
                    <Form.Check
                      type="checkbox"
                      id="remember"
                      label="Remember me"
                    />
                    <span className="text-muted small">
                      Secure login
                    </span>
                  </div>

                  <Button
                    type="submit"
                    className="login-button w-100"
                    disabled={loading}
                  >
                    {loading ? (
                      <>
                        <Spinner
                          size="sm"
                          animation="border"
                          className="me-2"
                        />
                        Signing in...
                      </>
                    ) : (
                      <>
                        Sign In <FaArrowRight className="ms-2" />
                      </>
                    )}
                  </Button>
                </Form>

                <div className="signup-link">
                  New to Connectly?
                  <Link to="/signup"> Create an account</Link>
                </div>

                <div className="form-footer">
                  Your community is waiting for you.
                </div>
              </Card.Body>
            </Card>
          </Col>

        </Row>
      </Container>
    </div>
  );
}

export default Login;
