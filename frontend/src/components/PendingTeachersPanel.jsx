import React, { useState, useEffect } from "react";
import { Card, Table, Button, Space, Tag, Empty, Popconfirm, Spin, message } from "antd";
import { CheckOutlined, CloseOutlined, ReloadOutlined } from "@ant-design/icons";
import axios from "axios";

export default function PendingTeachersPanel({ token }) {
  const [pendingTeachers, setPendingTeachers] = useState([]);
  const [approvedTeachers, setApprovedTeachers] = useState([]);
  const [loading, setLoading] = useState(false);
  const [approvalLoading, setApprovalLoading] = useState({});

  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // Fetch pending teachers
  const fetchPendingTeachers = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/admin/teachers/pending`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setPendingTeachers(response.data);
    } catch (error) {
      message.error(error.response?.data?.message || "Failed to fetch pending teachers");
    } finally {
      setLoading(false);
    }
  };

  // Fetch approved teachers
  const fetchApprovedTeachers = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/admin/teachers/approved`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setApprovedTeachers(response.data);
    } catch (error) {
      console.error("Failed to fetch approved teachers:", error);
    }
  };

  // Approve teacher
  const handleApproveTeacher = async (teacherId) => {
    setApprovalLoading((prev) => ({ ...prev, [teacherId]: true }));
    try {
      await axios.put(`${API_URL}/api/admin/teachers/approve/${teacherId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      message.success("Teacher approved successfully");
      fetchPendingTeachers();
      fetchApprovedTeachers();
    } catch (error) {
      message.error(error.response?.data?.message || "Failed to approve teacher");
    } finally {
      setApprovalLoading((prev) => ({ ...prev, [teacherId]: false }));
    }
  };

  // Reject teacher
  const handleRejectTeacher = async (teacherId) => {
    setApprovalLoading((prev) => ({ ...prev, [teacherId]: true }));
    try {
      await axios.put(`${API_URL}/api/admin/teachers/reject/${teacherId}`, {}, {
        headers: { Authorization: `Bearer ${token}` }
      });
      message.success("Teacher rejected successfully");
      fetchPendingTeachers();
    } catch (error) {
      message.error(error.response?.data?.message || "Failed to reject teacher");
    } finally {
      setApprovalLoading((prev) => ({ ...prev, [teacherId]: false }));
    }
  };

  // Initial load
  useEffect(() => {
    if (token) {
      fetchPendingTeachers();
      fetchApprovedTeachers();
    }
  }, [token]);

  const pendingColumns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (text) => <strong>{text}</strong>
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email"
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => <Tag color="warning">{status}</Tag>
    },
    {
      title: "Joined",
      dataIndex: "createdAt",
      key: "createdAt",
      render: (date) => new Date(date).toLocaleDateString()
    },
    {
      title: "Actions",
      key: "actions",
      render: (_, record) => (
        <Space>
          <Popconfirm
            title="Approve Teacher"
            description="Are you sure you want to approve this teacher?"
            onConfirm={() => handleApproveTeacher(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="primary"
              icon={<CheckOutlined />}
              loading={approvalLoading[record._id]}
              size="small"
            >
              Approve
            </Button>
          </Popconfirm>
          <Popconfirm
            title="Reject Teacher"
            description="Are you sure you want to reject this teacher?"
            onConfirm={() => handleRejectTeacher(record._id)}
            okText="Yes"
            cancelText="No"
          >
            <Button
              type="primary"
              danger
              icon={<CloseOutlined />}
              loading={approvalLoading[record._id]}
              size="small"
            >
              Reject
            </Button>
          </Popconfirm>
        </Space>
      )
    }
  ];

  const approvedColumns = [
    {
      title: "Name",
      dataIndex: "name",
      key: "name",
      render: (text) => <strong>{text}</strong>
    },
    {
      title: "Email",
      dataIndex: "email",
      key: "email"
    },
    {
      title: "Status",
      dataIndex: "status",
      key: "status",
      render: (status) => <Tag color="success">{status}</Tag>
    },
    {
      title: "Approved On",
      dataIndex: "updatedAt",
      key: "updatedAt",
      render: (date) => new Date(date).toLocaleDateString()
    }
  ];

  return (
    <Spin spinning={loading}>
      <div className="teachers-panel">
        {/* Pending Teachers Section */}
        <Card
          title={
            <span className="table-title">
              ⏳ Pending Teachers ({pendingTeachers.length})
            </span>
          }
          extra={
            <Button
              icon={<ReloadOutlined />}
              onClick={fetchPendingTeachers}
              loading={loading}
            >
              Refresh
            </Button>
          }
          style={{ marginBottom: "20px" }}
          className="teachers-card"
        >
          {pendingTeachers.length > 0 ? (
            <Table
              dataSource={pendingTeachers}
              columns={pendingColumns}
              rowKey="_id"
              pagination={{
                pageSize: 5,
                showTotal: (total) => `Total: ${total} pending teachers`
              }}
              scroll={{ x: 900 }}
            />
          ) : (
            <Empty description="No pending teachers" />
          )}
        </Card>

        {/* Approved Teachers Section */}
        <Card
          title={
            <span className="table-title">
              ✅ Approved Teachers ({approvedTeachers.length})
            </span>
          }
          className="teachers-card"
        >
          {approvedTeachers.length > 0 ? (
            <Table
              dataSource={approvedTeachers}
              columns={approvedColumns}
              rowKey="_id"
              pagination={{
                pageSize: 5,
                showTotal: (total) => `Total: ${total} approved teachers`
              }}
              scroll={{ x: 900 }}
            />
          ) : (
            <Empty description="No approved teachers" />
          )}
        </Card>
      </div>
    </Spin>
  );
}
