import React, { useState, useEffect, useContext, useRef } from "react";
import { AdminAuthContext } from "../../context/adminAuthContext";
import { SocketContext } from "../../context/socketContext";
import axios from "axios";
import { toast } from "react-toastify";
import AdminNavbar from "../../components/adminNavbar";
import DeleteStudentWithTimer from "../../components/DeleteStudentWithTimer";
import TabSlider from "../../components/TabSlider";
import PendingTeachersPanel from "../../components/PendingTeachersPanel";
import {
  Card,
  Table,
  Button,
  Input,
  Space,
  Row,
  Col,
  Statistic,
  Checkbox,
  Empty,
  Tag,
  Popconfirm
} from "antd";
import {
  DeleteOutlined,
  SearchOutlined,
  ClearOutlined
} from "@ant-design/icons";
import "../../styles/adminDashboard.css";

export default function AdminDashboard() {
  const { admin, token } = useContext(AdminAuthContext);
  const { socket, isConnected } = useContext(SocketContext);
  const [students, setStudents] = useState([]);
  const [totalCount, setTotalCount] = useState(0);
  const [activeCount, setActiveCount] = useState(0);
  const [searchQuery, setSearchQuery] = useState("");
  const [currentPage, setCurrentPage] = useState(1);
  const [totalPages, setTotalPages] = useState(1);
  const [loading, setLoading] = useState(false);
  const [selectedStudents, setSelectedStudents] = useState([]);
  const [activeTab, setActiveTab] = useState("students");
  
  // Track processed deletions to prevent duplicate updates
  const processedDeletionsRef = useRef(new Set());

  const ITEMS_PER_PAGE = 5;
  const API_URL = import.meta.env.VITE_API_URL || "http://localhost:5000";

  // Fetch student count
  const fetchStudentCount = async () => {
    try {
      const response = await axios.get(`${API_URL}/api/admin/students/count`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      setTotalCount(response.data.totalStudents);
      setActiveCount(response.data.activeStudents);
    } catch (error) {
      console.error("Error fetching student count:", error);
    }
  };

  // Fetch all students with pagination
  const fetchStudents = async (page = 1) => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_URL}/api/admin/students`, {
        params: {
          page,
          limit: ITEMS_PER_PAGE,
          search: searchQuery
        },
        headers: { Authorization: `Bearer ${token}` }
      });
      setStudents(response.data.students);
      setCurrentPage(response.data.pagination.currentPage);
      setTotalPages(response.data.pagination.totalPages);
    } catch (error) {
      toast.error("Failed to fetch students");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Clear search
  const clearSearch = () => {
    setSearchQuery("");
    setCurrentPage(1);
  };

  // Delete single student
  const deleteStudent = async (studentId) => {
    if (!window.confirm("Are you sure you want to delete this student?")) return;

    try {
      await axios.delete(`${API_URL}/api/admin/student/${studentId}`, {
        headers: { Authorization: `Bearer ${token}` }
      });
      toast.success("Student deleted successfully");
      fetchStudents(currentPage);
      fetchStudentCount();
    } catch (error) {
      toast.error("Failed to delete student");
      console.error(error);
    }
  };

  // Delete multiple students
  const deleteMultipleStudents = async () => {
    if (selectedStudents.length === 0) {
      toast.warning("Please select students to delete");
      return;
    }

    if (!window.confirm(`Delete ${selectedStudents.length} student(s)?`)) return;

    try {
      await axios.post(
        `${API_URL}/api/admin/students/delete-multiple`,
        { studentIds: selectedStudents },
        { headers: { Authorization: `Bearer ${token}` } }
      );
      toast.success(`${selectedStudents.length} student(s) deleted successfully`);
      setSelectedStudents([]);
      fetchStudents(currentPage);
      fetchStudentCount();
    } catch (error) {
      toast.error("Failed to delete students");
      console.error(error);
    }
  };

  // Schedule multiple students deletion
  const scheduleMultipleStudents = async () => {
    if (selectedStudents.length === 0) {
      toast.warning("Please select students to schedule");
      return;
    }
  };

  // Toggle student selection
  const toggleStudentSelection = (studentId) => {
    setSelectedStudents((prev) =>
      prev.includes(studentId)
        ? prev.filter((id) => id !== studentId)
        : [...prev, studentId]
    );
  };

  // Select/Deselect all
  const toggleSelectAll = () => {
    if (selectedStudents.length === students.length) {
      setSelectedStudents([]);
    } else {
      setSelectedStudents(students.map((s) => s._id));
    }
  };

  // Initial load
  useEffect(() => {
    if (token) {
      fetchStudentCount();
      fetchStudents(1);
    }
  }, [token]);

  // Fetch when search changes
  useEffect(() => {
    if (token) {
      setCurrentPage(1);
      fetchStudents(1);
    }
  }, [searchQuery, token]);

  // 🔥 NEW: Listen for deletion completion events
  useEffect(() => {
    if (!socket) {
      console.warn("⚠️ Socket is not connected yet");
      return;
    }

    console.log("📡 Setting up deletionCompleted listener on socket:", socket.id);

    const handleDeletionCompleted = (data) => {
      // Check if we've already processed this deletion
      const deletionId = data.deletionId.toString();
      if (processedDeletionsRef.current.has(deletionId)) {
        console.log(`⏭️  Skipping duplicate deletion event for ID: ${deletionId}`);
        return;
      }

      // Mark this deletion as processed
      processedDeletionsRef.current.add(deletionId);
      
      console.log("✅ Deletion completed event received:", data);
      
      // Show success notification
      toast.success(data.message, {
        position: "top-right",
        autoClose: 3000,
      });

      // Refresh students list and counts in real-time
      console.log("🔄 Refreshing students list and counts...");
      fetchStudents(currentPage);
      fetchStudentCount();
      
      // Clear selected students
      setSelectedStudents([]);
      
      // Clean up processed deletions after 30 seconds to prevent memory leak
      setTimeout(() => {
        processedDeletionsRef.current.delete(deletionId);
      }, 30000);
    };

    // Register listener
    socket.on("deletionCompleted", handleDeletionCompleted);
    console.log("✅ Listener registered for deletionCompleted");

    // Cleanup listener
    return () => {
      console.log("🧹 Removing deletionCompleted listener");
      socket.off("deletionCompleted", handleDeletionCompleted);
    };
  }, [socket]);

  return (
    <div className="admin-dashboard">
      <AdminNavbar />

      <div className="dashboard-container">
        {/* Header Stats - Full Width */}
        <div className="stats-section">
          <h1>Admin Dashboard</h1>
          <Row gutter={[16, 16]}>
            <Col xs={24} sm={8} md={6}>
              <Card className="stat-card">
                <Statistic title="Total Students" value={totalCount} />
              </Card>
            </Col>
            <Col xs={24} sm={8} md={6}>
              <Card className="stat-card">
                <Statistic title="Active Students" value={activeCount} />
              </Card>
            </Col>
            <Col xs={24} sm={8} md={6}>
              <Card className="stat-card">
                <Statistic title="Selected" value={selectedStudents.length} />
              </Card>
            </Col>
            <Col xs={24} sm={8} md={6}>
              <Card className="stat-card">
                <Statistic title="Pages" value={totalPages} />
              </Card>
            </Col>
          </Row>
        </div>

        {/* Tab Slider */}
        <TabSlider onTabChange={setActiveTab} />

        {/* Students Tab Content */}
        {activeTab === "students" && (
          <>
            {/* Search and Action Bar - Full Width */}
            <div className="search-action-section">
              <Row gutter={[16, 16]} align="middle">
                <Col xs={24} sm={24} md={12} lg={10}>
                  <Card className="search-card">
                    <Input
                      placeholder="Search by name..."
                      prefix={<SearchOutlined />}
                      value={searchQuery}
                      onChange={(e) => {
                        setSearchQuery(e.target.value);
                      }}
                      size="large"
                      autoComplete="off"
                      allowClear
                      onClear={() => setSearchQuery("")}
                    />
                  </Card>
                </Col>

                {/* Delete Now Button */}
                <Col xs={24} sm={24} md={12} lg={7}>
                  {selectedStudents.length > 0 && (
                    <Card className="delete-button-card">
                      <Popconfirm
                        title="Delete Students"
                        description={`Are you sure you want to delete ${selectedStudents.length} student(s)?`}
                        onConfirm={deleteMultipleStudents}
                        okText="Yes"
                        cancelText="No"
                      >
                        <Button
                          type="primary"
                          danger
                          block
                          size="large"
                          icon={<DeleteOutlined />}
                        >
                          Delete Now ({selectedStudents.length})
                        </Button>
                      </Popconfirm>
                    </Card>
                  )}
                </Col>

                {/* Scheduled Deletion Component - Only show when students selected */}
                {selectedStudents.length > 0 && (
                  <Col xs={24} sm={24} md={24} lg={7}>
                    <DeleteStudentWithTimer
                      selectedStudents={selectedStudents}
                      allStudents={students}
                      token={token}
                      onRefresh={() => {
                        setSelectedStudents([]);
                        fetchStudents(currentPage);
                        fetchStudentCount();
                      }}
                    />
                  </Col>
                )}
              </Row>
            </div>

            {/* Students Table - Full Width */}
            <div className="students-table-section">
              <Card 
                title={<span className="table-title">📚 Students List</span>}
                loading={loading}
                className="students-card"
              >
                {students.length > 0 ? (
                  <Table
                    dataSource={students}
                    rowKey="_id"
                    scroll={{ x: 900 }}
                    pagination={{
                      current: currentPage,
                      total: totalPages * ITEMS_PER_PAGE,
                      pageSize: ITEMS_PER_PAGE,
                      onChange: (page) => fetchStudents(page),
                      showTotal: (total, range) =>
                        `${range[0]}-${range[1]} of ${totalPages} pages`,
                    }}
                    columns={[
                      {
                        title: (
                          <Checkbox
                            checked={
                              students.length > 0 &&
                              selectedStudents.length === students.length
                            }
                            onChange={toggleSelectAll}
                          />
                        ),
                        render: (_, record) => (
                          <Checkbox
                            checked={selectedStudents.includes(record._id)}
                            onChange={() => toggleStudentSelection(record._id)}
                          />
                        ),
                        width: 50,
                      },
                      {
                        title: "Name",
                        dataIndex: ["user", "name"],
                        key: "name",
                        render: (text) => text || "N/A",
                        width: 120,
                      },
                      {
                        title: "Roll No",
                        dataIndex: "rollNo",
                        key: "rollNo",
                        width: 100,
                      },
                      {
                        title: "Gender",
                        dataIndex: "gender",
                        key: "gender",
                        render: (text) => <Tag color="blue">{text}</Tag>,
                        width: 80,
                      },
                      {
                        title: "Department",
                        dataIndex: "department",
                        key: "department",
                        render: (text) => <Tag color="cyan">{text}</Tag>,
                        width: 120,
                      },
                      {
                        title: "Courses",
                        dataIndex: "courses",
                        key: "courses",
                        render: (courses) =>
                          courses && courses.length > 0
                            ? courses.map((course) => (
                                <Tag key={course} color="green">
                                  {course}
                                </Tag>
                              ))
                            : "N/A",
                        width: 150,
                      },
                      {
                        title: "Actions",
                        key: "actions",
                        render: (_, record) => (
                          <Popconfirm
                            title="Delete Student"
                            description="Are you sure?"
                            onConfirm={() => deleteStudent(record._id)}
                            okText="Yes"
                            cancelText="No"
                          >
                            <Button
                              danger
                              size="small"
                              icon={<DeleteOutlined />}
                            >
                              Delete
                            </Button>
                          </Popconfirm>
                        ),
                        width: 90,
                      },
                    ]}
                  />
                ) : (
                  <Empty description="No students found" />
                )}
              </Card>
            </div>
          </>
        )}

        {/* Teachers Tab Content */}
        {activeTab === "teachers" && (
          <PendingTeachersPanel token={token} />
        )}
      </div>
    </div>
  );
}
