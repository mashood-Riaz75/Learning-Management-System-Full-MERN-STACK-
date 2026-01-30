import { useState, useEffect, useContext } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Form, Input, Button, Card, Row, Col, Checkbox, Divider } from "antd";
import { MailOutlined, LockOutlined, EyeOutlined, EyeInvisibleOutlined } from "@ant-design/icons";
import axios from "axios";
import api from "../../api/axios";
import { toast } from "react-toastify";
import "../../styles/auth.css";
import { AuthContext } from "../../context/authContext";
import { AdminAuthContext } from "../../context/adminAuthContext";

const emailRegex =
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

export default function Login() {
  const [formData, setFormData] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

  const { user, login } = useContext(AuthContext);
  const { adminLogin } = useContext(AdminAuthContext);
  const navigate = useNavigate();

  // ✅ Redirect AFTER context updates
  useEffect(() => {
    if (user?.role === "teacher") navigate("/teacher-dashboard");
    if (user?.role === "student") navigate("/student-dashboard");
  }, [user, navigate]);

  const handleChange = (e) => {
    const { name, value } = e.target;
    setFormData({ ...formData, [name]: value });
  };

  const submitHandler = async (values) => {
    const email = values?.email || formData.email;
    const password = values?.password || formData.password;

    // ---------- VALIDATIONS ----------
    if (!emailRegex.test(email.trim())) {
      return toast.error("Enter a valid email address");
    }

    if (!password.trim()) {
      return toast.error("Password cannot be empty");
    }

    if (password.includes(" ")) {
      return toast.error("Password cannot contain spaces");
    }
    // ---------------------------------

    try {
      setLoading(true);

      // Try admin login first
      try {
        const adminResponse = await api.post("/admin/login", {
          email: email.trim(),
          password: password
        });

        const { token, user } = adminResponse.data;
        localStorage.setItem("adminToken", token);
        if (rememberMe) localStorage.setItem("rememberEmail", email.trim());
        api.defaults.headers.common["Authorization"] = `Bearer ${token}`;
        await adminLogin(email.trim(), password);
        toast.success("Admin login successful!");
        navigate("/admin-dashboard");
        return;
      } catch (adminErr) {
        // If admin login fails, try teacher/student login
      }

      // Teacher/Student login
      const { data } = await api.post("/auth/login", {
        email: email.trim(),
        password: password
      });

      login(data.token, data.role, data.user);
      if (rememberMe) localStorage.setItem("rememberEmail", email.trim());
      toast.success("Login successful!");
    } catch (err) {
      toast.error(err.response?.data?.message || "Invalid email or password");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="auth-container-ant">
      <Row justify="center" align="middle" style={{ minHeight: "100vh" }}>
        <Col xs={22} sm={20} md={12} lg={8}>
          <Card
            className="login-card"
            title={
              <div className="login-card-title">
                <h2>Login</h2>
              </div>
            }
            bordered={false}
          >
            <Form
              layout="vertical"
              onFinish={submitHandler}
              autoComplete="off"
              className="login-form"
            >
              {/* Email Field */}
              <Form.Item
                name="email"
                label="Email Address"
                rules={[
                  { required: true, message: "Please enter your email" },
                  {
                    pattern: emailRegex,
                    message: "Please enter a valid email"
                  }
                ]}
              >
                <Input
                  prefix={<MailOutlined />}
                  placeholder="Enter your email"
                  type="email"
                  size="large"
                  value={formData.email}
                  onChange={handleChange}
                  autoComplete="off"
                />
              </Form.Item>

              {/* Password Field */}
              <Form.Item
                name="password"
                label="Password"
                rules={[
                  { required: true, message: "Please enter your password" }
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Enter your password"
                  size="large"
                  value={formData.password}
                  onChange={handleChange}
                  autoComplete="new-password"
                  iconRender={(visible) =>
                    visible ? <EyeOutlined /> : <EyeInvisibleOutlined />
                  }
                />
              </Form.Item>

              {/* Remember Me & Forgot Password */}
              <div className="login-footer">
                <Checkbox
                  checked={rememberMe}
                  onChange={(e) => setRememberMe(e.target.checked)}
                >
                  Remember me
                </Checkbox>
                <Link to="/forgot-password" className="forgot-link">
                  Forgot Password?
                </Link>
              </div>

              {/* Submit Button */}
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  block
                  loading={loading}
                  className="login-btn"
                >
                  {loading ? "Logging in..." : "Login"}
                </Button>
              </Form.Item>
            </Form>

            <Divider>New User?</Divider>

            {/* Register Link */}
            <div className="auth-link-section">
              <Link to="/register">
                <Button block size="large" className="register-link-btn">
                  Create Account
                </Button>
              </Link>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
