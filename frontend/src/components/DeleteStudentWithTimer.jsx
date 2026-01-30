import React, { useState, useEffect, useContext } from "react";
import axios from "axios";
import { SocketContext } from "../context/socketContext";
import { Card, Button, InputNumber, Space, List, Tag, Popconfirm, Empty } from "antd";
import { DeleteOutlined, ClockCircleOutlined } from "@ant-design/icons";

const DeleteStudentWithTimer = ({ 
  selectedStudents = [], 
  allStudents = [], 
  token,
  onRefresh 
}) => {
  const [timerDuration, setTimerDuration] = useState(10);
  const [scheduledDeletions, setScheduledDeletions] = useState([]);
  const [loading, setLoading] = useState(false);
  const { socket } = useContext(SocketContext);
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // Fetch scheduled deletions
  const fetchScheduledDeletions = async () => {
    try {
      if (!token) {
        return;
      }
      
      const url = `${API_URL}/api/admin/scheduled-deletions`;
      
      const response = await axios.get(url, {
        headers: { Authorization: `Bearer ${token}` }
      });
      
      // Ensure data is an array
      const deletions = response.data?.data || [];
      setScheduledDeletions(Array.isArray(deletions) ? deletions : []);
    } catch (error) {
      console.error("❌ Error fetching scheduled deletions:", error.message);
      setScheduledDeletions([]);
    }
  };

  // Only fetch on initial mount
  useEffect(() => {
    if (!token) return;

    // Initial fetch only
    fetchScheduledDeletions();
  }, [token]);

  // 🔥 NEW: Listen for deletion completion events
  useEffect(() => {
    if (!socket) return;

    const handleDeletionCompleted = (data) => {
      console.log("✅ Deletion completed event received in component:", data);
      
      // Remove the completed deletion from the list
      setScheduledDeletions(prev =>
        prev.filter(deletion => !deletion._id === data.deletionId)
      );

      // Fetch updated list
      fetchScheduledDeletions();
    };

    // Register listener
    socket.on("deletionCompleted", handleDeletionCompleted);

    // Cleanup listener
    return () => {
      socket.off("deletionCompleted", handleDeletionCompleted);
    };
  }, [socket]);

  const handleScheduleDeletion = async () => {
    if (!selectedStudents || selectedStudents.length === 0) {
      alert("Please select at least one student");
      return;
    }

    setLoading(true);
    try {
      const url = `${API_URL}/api/admin/delete-schedule`;

      const response = await axios.post(
        url,
        {
          studentIds: selectedStudents,
          timerDuration: parseInt(timerDuration)
        },
        { headers: { Authorization: `Bearer ${token}` } }
      );

      alert(`✅ Deletion scheduled! Timer: ${timerDuration}s`);
      await fetchScheduledDeletions();
      
      if (onRefresh) {
        onRefresh();
      }
    } catch (error) {
      console.error("❌ Error scheduling deletion:", error.message);
      alert("Error: " + (error.response?.data?.message || error.message));
    } finally {
      setLoading(false);
    }
  };

  const handleCancelDeletion = async (deletionId) => {
    if (window.confirm("Are you sure you want to cancel this deletion?")) {
      try {
        await axios.put(
          `${API_URL}/api/admin/cancel-deletion/${deletionId}`,
          {},
          { headers: { Authorization: `Bearer ${token}` } }
        );
        alert("✅ Deletion cancelled!");
        await fetchScheduledDeletions();
      } catch (error) {
        alert("Error: " + (error.response?.data?.message || error.message));
      }
    }
  };

  const getTimerColor = (remainingTime) => {
    if (remainingTime <= 0) return "#dc3545";
    if (remainingTime <= 5) return "#ff9800";
    return "#28a745";
  };

  return (
    <Card 
      title={
        <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
          <ClockCircleOutlined style={{ fontSize: "18px" }} />
          Scheduled Deletion
        </div>
      }
      style={{ width: "100%" }}
    >
      <Space direction="vertical" style={{ width: "100%" }} size="large">
        {/* Schedule Section */}
        <div style={{ padding: "10px", backgroundColor: "#f0f2f5", borderRadius: "4px" }}>
          <div style={{ marginBottom: "10px" }}>
            <strong>📝 Selected Students: {selectedStudents?.length || 0}</strong>
          </div>

          <Space style={{ marginBottom: "10px" }}>
            <label>
              <strong>Timer (seconds):</strong>
            </label>
            <InputNumber
              min={5}
              max={300}
              value={timerDuration}
              onChange={(value) => setTimerDuration(value || 10)}
              style={{ width: "80px" }}
            />
          </Space>

          <Button
            type="primary"
            danger
            block
            onClick={handleScheduleDeletion}
            disabled={!selectedStudents || selectedStudents.length === 0 || loading}
            loading={loading}
            icon={<DeleteOutlined />}
          >
            {loading
              ? "Scheduling..."
              : `Schedule Delete (${selectedStudents?.length || 0})`}
          </Button>
        </div>

        {/* Scheduled Deletions List */}
        <div>
          <strong style={{ display: "block", marginBottom: "10px" }}>
            ⏱️ Pending Deletions ({scheduledDeletions?.length || 0})
          </strong>

          {!scheduledDeletions || scheduledDeletions.length === 0 ? (
            <Empty description="No scheduled deletions" style={{ margin: "20px 0" }} />
          ) : (
            <List
              dataSource={scheduledDeletions}
              renderItem={(deletion) => (
                <List.Item
                  style={{
                    padding: "12px",
                    backgroundColor: "#fff3cd",
                    marginBottom: "8px",
                    borderRadius: "4px",
                    border: "1px solid #ff9800"
                  }}
                >
                  <List.Item.Meta
                    title={
                      <div style={{ display: "flex", alignItems: "center", gap: "8px" }}>
                        <span>👥 {deletion?.studentIds?.length || 0} Student(s)</span>
                        <Tag color={deletion?.status === "pending" ? "orange" : "blue"}>
                          {deletion?.status?.toUpperCase() || "UNKNOWN"}
                        </Tag>
                      </div>
                    }
                    description={
                      <div style={{ marginTop: "8px" }}>
                        <div style={{ fontSize: "14px" }}>
                          <strong>Timer:</strong>{" "}
                          <span
                            style={{
                              fontSize: "18px",
                              fontWeight: "bold",
                              color: getTimerColor(deletion?.remainingTime || 0)
                            }}
                          >
                            {Math.max(0, deletion?.remainingTime || 0)}s
                          </span>
                        </div>
                      </div>
                    }
                  />
                  <Popconfirm
                    title="Cancel Deletion"
                    description="This cannot be undone"
                    onConfirm={() => handleCancelDeletion(deletion._id)}
                    okText="Yes"
                    cancelText="No"
                  >
                    <Button type="primary" danger size="small">
                      ✕ Cancel
                    </Button>
                  </Popconfirm>
                </List.Item>
              )}
            />
          )}
        </div>
      </Space>
    </Card>
  );
};

export default DeleteStudentWithTimer;
