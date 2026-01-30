import React, { useContext } from "react";
import { Layout, Button, Space, Typography } from "antd";
import { LogoutOutlined, UserOutlined, DashboardOutlined } from "@ant-design/icons";
import { useNavigate } from "react-router-dom";
import { AdminAuthContext } from "../context/adminAuthContext";
import { toast } from "react-toastify";
import "../styles/adminNavbar.css";

const { Title } = Typography;

export default function AdminNavbar() {
  const { admin, adminLogout } = useContext(AdminAuthContext);
  const navigate = useNavigate();

  const handleLogout = () => {
    adminLogout();
    toast.success("Logged out successfully");
    navigate("/admin-login");
  };

  return (
    <Layout.Header
      style={{
        background: "linear-gradient(90deg, #667eea 0%, #764ba2 100%)",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0 30px",
        marginBottom: "20px",
        borderRadius: "12px",
        boxShadow: "0 8px 24px rgba(102, 126, 234, 0.25)",
        height: "70px"
      }}
      className="admin-navbar"
    >
      <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
        <DashboardOutlined style={{ fontSize: "24px", color: "white" }} />
        <Title level={2} style={{ color: "#fff", margin: 0, fontWeight: 700, letterSpacing: "-0.5px" }}>
          LMS Admin
        </Title>
      </div>

      <Space style={{ color: "#fff" }} size="large" className="navbar-space">
        <Space size="middle" style={{ display: "flex", alignItems: "center" }}>
          <UserOutlined style={{ fontSize: "16px" }} />
          <span style={{ fontWeight: 500, fontSize: "14px" }}>Welcome, <strong>{admin?.name}</strong></span>
        </Space>
        <Button
          type="primary"
          danger
          icon={<LogoutOutlined />}
          onClick={handleLogout}
          style={{
            background: "linear-gradient(135deg, #f093fb 0%, #f5576c 100%)",
            border: "none",
            borderRadius: "8px",
            fontWeight: 600,
            boxShadow: "0 4px 12px rgba(245, 87, 108, 0.3)"
          }}
          className="logout-btn"
        >
          Logout
        </Button>
      </Space>
    </Layout.Header>
  );
}
