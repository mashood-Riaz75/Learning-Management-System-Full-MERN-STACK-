import { useContext } from "react";
import { Layout, Button, Space } from "antd";
import { LogoutOutlined } from "@ant-design/icons";
import { AuthContext } from "../context/authContext";
import { useNavigate } from "react-router-dom";

export default function StudentNavbar() {
  const { logout } = useContext(AuthContext);
  const navigate = useNavigate();

  const logoutHandler = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("user");
    localStorage.removeItem("role");
    navigate("/login");
    logout();
  };

  return (
    <Layout.Header
      style={{
        background: "linear-gradient(90deg, #667eea, #764ba2)",
        color: "#fff",
        display: "flex",
        justifyContent: "space-between",
        alignItems: "center",
        padding: "0 25px",
        marginBottom: "20px",
        borderRadius: "10px"
      }}
    >
      <h2 style={{ color: "#fff", margin: 0, fontSize: 20 }}>
        Welcome to Student Dashboard
      </h2>
      <Space>
        <Button
          type="primary"
          danger
          icon={<LogoutOutlined />}
          onClick={logoutHandler}
        >
          Logout
        </Button>
      </Space>
    </Layout.Header>
  );
}
