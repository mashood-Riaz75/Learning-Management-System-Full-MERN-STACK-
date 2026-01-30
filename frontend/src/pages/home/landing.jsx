import { useNavigate } from "react-router-dom";
import { Button, Card, Space, Row, Col, Divider } from "antd";
import { BookOutlined, TeamOutlined, LogoutOutlined } from "@ant-design/icons";
import "../../styles/landing.css";

export default function Landing() {
  const navigate = useNavigate();

  return (
    <div className="landing">
      <div className="overlay">
        <div className="content">
          <Card
            style={{
              maxWidth: 600,
              margin: "0 auto",
              textAlign: "center",
              border: "none",
              boxShadow: "0 8px 24px rgba(0, 0, 0, 0.15)",
            }}
          >
            <h1 style={{ fontSize: 40, marginBottom: 16 }}>
              Welcome to Apex LMS 🎓
            </h1>
<h3> Promoting learning to achieve career performance</h3>
            <p className="subtitle">
              A complete Learning Management System for teachers and students
            </p>

            <p className="description">
              Manage students, courses, profiles, and learning progress all in
              one place.
            </p>

            <Divider />

            <Space direction="vertical" style={{ width: "100%" }} size="large">
              <Row gutter={[16, 16]} justify="center">
                <Col xs={24} sm={12}>
                  <Button
                    type="primary"
                    size="large"
                    icon={<BookOutlined />}
                    onClick={() => navigate("/register")}
                    block
                  >
                    Register
                  </Button>
                </Col>
                <Col xs={24} sm={12}>
                  <Button
                    type="default"
                    size="large"
                    icon={<TeamOutlined />}
                    onClick={() => navigate("/login")}
                    block
                  >
                    Teacher Login
                  </Button>
                </Col>
              </Row>

              <Button
                type="dashed"
                size="large"
                icon={<LogoutOutlined />}
                onClick={() => navigate("/login")}
                block
              >
                Student Login
              </Button>
            </Space>
          </Card>
        </div>
      </div>
    </div>
  );
}
