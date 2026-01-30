import { useEffect, useState } from "react";
import api from "../../api/axios.js";
import Navbar from "../../components/navbar.jsx";
import StudentTable from "../../components/studentTable.jsx";
import AddStudentSlider from "../../components/AddStudentSlider.jsx";
import UpdateStudentSlider from "../../components/UpdateStudentSlider.jsx";
import Loader from "../../components/Loader.jsx";
import { Card, Button, Input, Space, Row, Col, Pagination, Statistic } from "antd";
import { PlusOutlined, SearchOutlined } from "@ant-design/icons";
import "../../styles/dashboard.css";

const PAGE_SIZE = 5;

export default function TeacherDashboard() {
  const [students, setStudents] = useState([]);
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [updateOpen, setUpdateOpen] = useState(false);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [count, setCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [page, setPage] = useState(1);

  const refresh = async () => {
    await loadStudents();
    await loadCount();
  };

  const loadStudents = async () => {
    const { data } = await api.get("/teacher/students?page=1");
    setStudents(data.students || data);
  };

  const loadCount = async () => {
    const { data } = await api.get("/teacher/students/count");
    setCount(data.count); // ✅ TOTAL students only
  };

  useEffect(() => {
    const load = async () => {
      setLoading(true);
      await Promise.all([loadStudents(), loadCount()]);
      setLoading(false);
    };
    load();
  }, []);

  /* 🔍 SEARCH ON FULL DATA */
  const filteredStudents = students.filter(
    (s) =>
      s.user.name.toLowerCase().includes(search.toLowerCase()) ||
      s.user.email.toLowerCase().includes(search.toLowerCase())
  );

  /* 📄 PAGINATION AFTER SEARCH */
  const totalPages = Math.ceil(filteredStudents.length / PAGE_SIZE);
  const startIndex = (page - 1) * PAGE_SIZE;
  const paginatedStudents = filteredStudents.slice(
    startIndex,
    startIndex + PAGE_SIZE
  );

  /* Reset to page 1 when searching */
  useEffect(() => {
    setPage(1);
  }, [search]);

  const handleUpdateStudent = (student) => {
    setSelectedStudent(student);
    setUpdateOpen(true);
  };

  if (loading) {
    return (
      <>
        <Navbar />
        <div className="page-loader">
          <Loader />
        </div>
      </>
    );
  }

  return (
    <>
      <Navbar />

      <div className="dashboard">
        <div className="top-bar">
          <Card style={{ flex: 1 }}>
            <Statistic title="Total Students" value={count} />
          </Card>

          <Input
            placeholder="Search by name or email"
            prefix={<SearchOutlined />}
            value={search}
            onChange={(e) => setSearch(e.target.value)}
            style={{ flex: 2, marginLeft: 16 }}
          />

          <Button
            type="primary"
            icon={<PlusOutlined />}
            onClick={() => setOpen(true)}
            style={{ marginLeft: 16 }}
          >
            Add Student
          </Button>
        </div>

        {/* Table */}
        <StudentTable students={paginatedStudents} onUpdate={handleUpdateStudent} />

        {/* Showing range & Pagination */}
        <Row justify="space-between" align="middle" style={{ marginTop: 20 }}>
          <Col>
            <span>
              Showing {startIndex + 1}–
              {Math.min(startIndex + PAGE_SIZE, filteredStudents.length)} of{" "}
              {filteredStudents.length}
            </span>
          </Col>
          {totalPages > 1 && (
            <Col>
              <Pagination
                current={page}
                total={filteredStudents.length}
                pageSize={PAGE_SIZE}
                onChange={setPage}
              />
            </Col>
          )}
        </Row>
      </div>

      <AddStudentSlider
        open={open}
        onClose={() => setOpen(false)}
        refresh={refresh}
      />

      <UpdateStudentSlider
        open={updateOpen}
        onClose={() => setUpdateOpen(false)}
        refresh={refresh}
        student={selectedStudent}
      />
    </>
  );
}
