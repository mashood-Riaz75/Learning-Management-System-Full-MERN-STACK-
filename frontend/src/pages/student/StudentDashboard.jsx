import { useEffect, useState, useContext } from "react";
import { useNavigate } from "react-router-dom";
import api from "../../api/axios";
import Navbar from "../../components/studentNavbar.jsx";
import ProfileImageUploader from "../../components/profileImageUploader.jsx";
import { toast } from "react-toastify";
import { useSocket } from "../../hooks/useSocket.js";
import { AuthContext } from "../../context/authContext.jsx";
import {
  Card,
  Descriptions,
  Avatar,
  Tag,
  Row,
  Col,
  Skeleton,
  Empty,
  Space,
} from "antd";
import { UserOutlined, BookOutlined, TeamOutlined } from "@ant-design/icons";
import "../../styles/studentDashboard.css";

const BACKEND_URL =
  import.meta.env.VITE_API_URL || "http://localhost:5000";

export default function StudentDashboard() {
  const [student, setStudent] = useState(null);
  const [image, setImage] = useState("");
  const [loading, setLoading] = useState(true);
  const navigate = useNavigate();
  const { logout } = useContext(AuthContext);
  
  // Get auth data
  const token = localStorage.getItem("token");
  const role = localStorage.getItem("role");
  
  // Initialize socket connection
  const { socket, isConnected, studentRemovalData, setRemovalCallback } = useSocket(token, role);

  useEffect(() => {
    const loadProfile = async () => {
      try {
        const { data } = await api.get("/student/me");
        setStudent(data);
        setImage(
          data.profileImage ? `${BACKEND_URL}${data.profileImage}` : ""
        );
      } catch (err) {
        console.error(err);
        toast.error("Failed to load profile");
      } finally {
        setLoading(false);
      }
    };

    loadProfile();
  }, []);

  // Handle student removal notification
  useEffect(() => {
    const handleStudentRemoved = (data) => {
      console.log("🚨 Handling student removal:", data);
      toast.error(data.message || "Your account has been removed by the admin");
      
      // Logout and redirect
      setTimeout(() => {
        localStorage.removeItem("token");
        localStorage.removeItem("user");
        localStorage.removeItem("role");
        logout();
        navigate("/login");
      }, 1500);
    };

    // Set the callback for socket removal event immediately
    console.log("📌 Setting removal callback...");
    setRemovalCallback(handleStudentRemoved);
  }, [navigate, logout, setRemovalCallback]);

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="student-dashboard-container">
          <Skeleton active paragraph={{ rows: 4 }} />
        </div>
      </>
    );
  }

  if (!student) {
    return (
      <>
        <Navbar />
        <div className="student-dashboard-container">
          <Empty description="Unable to load profile" />
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />
      <div className="student-dashboard-container">
        {/* Profile Header Section */}
        <div className="profile-header-section">
          <Card style={{ marginBottom: 24 }}>
            <Row gutter={[24, 24]}>
              {/* Profile Image */}
              <Col xs={24} sm={8} md={6} style={{ textAlign: "center" }}>
                <div className="profile-image-container">
                  <ProfileImageUploader image={image} setImage={setImage} />
                </div>
              </Col>

              {/* Profile Info */}
              <Col xs={24} sm={16} md={18}>
                <div className="profile-info-section">
                  <Space direction="vertical" style={{ width: "100%" }}>
                    <div>
                      <h2 className="student-name">{student.user?.name}</h2>
                      <p className="student-email">{student.user?.email}</p>
                    </div>
                    <div className="profile-meta">
                      <Tag color="blue" icon={<BookOutlined />}>
                        {student.department}
                      </Tag>
                      <Tag color="green">
                        {student.gender}
                      </Tag>
                    </div>
                  </Space>
                </div>
              </Col>
            </Row>
          </Card>
        </div>

        {/* Main Content Grid */}
        <Row gutter={[24, 24]}>
          {/* Personal Information */}
          <Col xs={24} md={12}>
            <Card
              title={
                <Space>
                  <UserOutlined />
                  Personal Information
                </Space>
              }
            >
              <Descriptions column={1} size="small">
                <Descriptions.Item label="Email">
                  {student.user?.email}
                </Descriptions.Item>
                <Descriptions.Item label="Gender">
                  {student.gender || "Not specified"}
                </Descriptions.Item>
                <Descriptions.Item label="Department">
                  {student.department || "Not assigned"}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>

          {/* Courses */}
          <Col xs={24} md={12}>
            <Card
              title={
                <Space>
                  <BookOutlined />
                  Courses
                </Space>
              }
            >
              {student.courses && student.courses.length > 0 ? (
                <Space direction="vertical" style={{ width: "100%" }}>
                  {student.courses.map((course, idx) => (
                    <Tag key={idx} color="cyan">
                      {course}
                    </Tag>
                  ))}
                </Space>
              ) : (
                <Empty description="No courses enrolled" />
              )}
            </Card>
          </Col>

          {/* Teacher Information */}
          <Col xs={24} md={12}>
            <Card
              title={
                <Space>
                  <TeamOutlined />
                  Assigned Teacher
                </Space>
              }
            >
              <Descriptions column={1} size="small">
                <Descriptions.Item label="Teacher Name">
                  {student.teacher?.name || "Not assigned"}
                </Descriptions.Item>
                <Descriptions.Item label="Teacher Email">
                  {student.teacher?.email || "Not available"}
                </Descriptions.Item>
              </Descriptions>
            </Card>
          </Col>
        </Row>
      </div>
    </>
  );
}
