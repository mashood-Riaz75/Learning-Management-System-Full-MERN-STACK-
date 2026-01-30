import { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import { Form, Input, Button, Card, Row, Col, Space, Divider, Progress, Tag } from "antd";
import { EyeInvisibleOutlined, EyeOutlined, UserOutlined, MailOutlined, LockOutlined } from "@ant-design/icons";
import api from "../../api/axios";
import { toast } from "react-toastify";
import "../../styles/auth.css";


const emailRegex =
  /^[a-zA-Z0-9._%+-]+@[a-zA-Z0-9.-]+\.[a-zA-Z]{2,}$/;

const passwordRegex =
  /^(?=.*[a-z])(?=.*[A-Z])(?=.*\d)(?=.*[@$!%*?&])[A-Za-z\d@$!%*?&]{8,}$/;

const checkPasswordStrength = (password) => {
  let strength = 0;
  if (password.length >= 8) strength++;
  if (/[a-z]/.test(password)) strength++;
  if (/[A-Z]/.test(password)) strength++;
  if (/\d/.test(password)) strength++;
  if (/[@$!%*?&]/.test(password)) strength++;
  return strength;
};

export default function Register() {
  const navigate = useNavigate();

  const [loading, setLoading] = useState(false);
  const [password, setPassword] = useState("");
  const [formData, setFormData] = useState({ name: "", email: "", password: "" });
  const passwordStrength = checkPasswordStrength(password);

  const submitHandler = async (values) => {
    const name = values?.name || formData.name;
    const email = values?.email || formData.email;
    const pwd = values?.password || formData.password;

    if (!name?.trim()) {
      toast.error("Name required");
      return;
    }
    if (!emailRegex.test(email?.trim())) {
      toast.error("Invalid email format");
      return;
    }
    if (!passwordRegex.test(pwd)) {
      toast.error("Password must contain upper, lower, number & special char");
      return;
    }

    try {
      setLoading(true);
      await api.post("/auth/register-teacher", {
        name: name.trim(),
        email: email.trim(),
        password: pwd
      });

      toast.success("Registration successful. Please login");
      setFormData({ name: "", email: "", password: "" });
      setPassword("");
      navigate("/login");
    } catch (err) {
      toast.error(err.response?.data?.message || "Register failed");
    } finally {
      setLoading(false);
    }
  };

  const getPasswordStrengthColor = () => {
    if (passwordStrength <= 1) return "#ff4757";
    if (passwordStrength <= 2) return "#ffa502";
    if (passwordStrength <= 3) return "#ffd93d";
    if (passwordStrength <= 4) return "#6bcf7f";
    return "#2ecc71";
  };

  const getPasswordStrengthText = () => {
    if (!password) return "";
    if (passwordStrength <= 1) return "Weak";
    if (passwordStrength <= 2) return "Fair";
    if (passwordStrength <= 3) return "Good";
    if (passwordStrength <= 4) return "Strong";
    return "Very Strong";
  };

  return (
    <div className="auth-container-ant">
      <Row justify="center" align="middle" style={{ minHeight: "100vh" }}>
        <Col xs={22} sm={20} md={12} lg={8}>
          <Card
            className="register-card"
            title={
              <div className="register-card-title">
                <h2>Teacher Registration</h2>
              </div>
            }
            bordered={false}
          >
            <Form
              layout="vertical"
              onFinish={submitHandler}
              autoComplete="off"
              className="register-form"
            >
              {/* Name Field */}
              <Form.Item
                name="name"
                label="Full Name"
                rules={[
                  { required: true, message: "Please enter your name" },
                  { min: 2, message: "Name must be at least 2 characters" }
                ]}
              >
                <Input
                  prefix={<UserOutlined />}
                  placeholder="Enter your full name"
                  size="large"
                  value={formData.name}
                  onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                  autoComplete="off"
                />
              </Form.Item>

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
                  onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  autoComplete="off"
                />
              </Form.Item>

              {/* Password Field */}
              <Form.Item
                name="password"
                label="Password"
                rules={[
                  { required: true, message: "Please enter a password" },
                  {
                    pattern: passwordRegex,
                    message: "Password must contain uppercase, lowercase, number & special character"
                  }
                ]}
              >
                <Input.Password
                  prefix={<LockOutlined />}
                  placeholder="Enter password"
                  size="large"
                  value={password}
                  onChange={(e) => {
                    setPassword(e.target.value);
                    setFormData({ ...formData, password: e.target.value });
                  }}
                  autoComplete="new-password"
                  iconRender={(visible) =>
                    visible ? <EyeOutlined /> : <EyeInvisibleOutlined />
                  }
                />
              </Form.Item>

              {/* Password Strength Indicator */}
              {password && (
                <div className="password-strength-section">
                  <div className="strength-label">
                    <span>Password Strength:</span>
                    <Tag color={getPasswordStrengthColor()}>
                      {getPasswordStrengthText()}
                    </Tag>
                  </div>
                  <Progress
                    percent={(passwordStrength / 5) * 100}
                    strokeColor={getPasswordStrengthColor()}
                    size="small"
                    showInfo={false}
                  />
                  <div className="password-requirements">
                    <p style={{ marginBottom: "8px", fontSize: "12px", color: "#666" }}>
                      Password requirements:
                    </p>
                    <div className="requirements-list">
                      <div className={password.length >= 8 ? "met" : "unmet"}>
                        ✓ At least 8 characters
                      </div>
                      <div className={/[a-z]/.test(password) ? "met" : "unmet"}>
                        ✓ Lowercase letter
                      </div>
                      <div className={/[A-Z]/.test(password) ? "met" : "unmet"}>
                        ✓ Uppercase letter
                      </div>
                      <div className={/\d/.test(password) ? "met" : "unmet"}>
                        ✓ Number
                      </div>
                      <div className={/[@$!%*?&]/.test(password) ? "met" : "unmet"}>
                        ✓ Special character (@$!%*?&)
                      </div>
                    </div>
                  </div>
                </div>
              )}

              {/* Submit Button */}
              <Form.Item>
                <Button
                  type="primary"
                  htmlType="submit"
                  size="large"
                  block
                  loading={loading}
                  className="register-btn"
                >
                  {loading ? "Registering..." : "Register"}
                </Button>
              </Form.Item>
            </Form>

            <Divider>Already have an account?</Divider>

            {/* Login Link */}
            <div className="auth-link-section">
              <Link to="/login" className="login-link">
                <Button type="default" block size="large">
                  Go to Login
                </Button>
              </Link>
            </div>
          </Card>
        </Col>
      </Row>
    </div>
  );
}
