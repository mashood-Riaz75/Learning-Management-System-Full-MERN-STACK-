import { useState, useEffect } from "react";
import api from "../api/axios";
import { toast } from "react-toastify";
import "../styles/addStudentSlider.css";

const COURSE_OPTIONS = [
  "Math",
  "Physics",
  "Chemistry",
  "Islamiyat",
  "Accounting"
];

const DEPARTMENT_OPTIONS = [
  "Computer Science",
  "Engineering",
  "Business",
  "Science",
  "Arts"
];

export default function UpdateStudentSlider({
  open,
  onClose,
  refresh,
  student
}) {
  const [form, setForm] = useState({
    name: "",
    email: "",
    rollNo: "",
    gender: "",
    department: "",
    courses: []
  });

  const [loading, setLoading] = useState(false);

  useEffect(() => {
    if (student && open) {
      setForm({
        name: student.user.name,
        email: student.user.email,
        rollNo: student.rollNo,
        gender: student.gender,
        department: student.department,
        courses: student.courses
      });
    }
  }, [student, open]);

  const handleCheckbox = (course) => {
    setForm((prev) => ({
      ...prev,
      courses: prev.courses.includes(course)
        ? prev.courses.filter((c) => c !== course)
        : [...prev.courses, course]
    }));
  };

  const submitHandler = async (e) => {
    e.preventDefault();

    if (
      !form.name.trim() ||
      !form.email.trim() ||
      !form.rollNo.trim() ||
      !form.gender ||
      !form.department.trim() ||
      form.courses.length === 0
    ) {
      return toast.error("All fields are required");
    }

    try {
      setLoading(true);

      await api.put(`/teacher/student/${student._id}`, form);

      toast.success("Student updated successfully");

      await refresh();

      onClose();
    } catch (err) {
      toast.error(err.response?.data?.message || "Failed to update student");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className={`slider ${open ? "open" : ""}`}>
      <h3>Update Student</h3>

      <form onSubmit={submitHandler}>
        <input
          placeholder="Name"
          value={form.name}
          onChange={(e) =>
            setForm({ ...form, name: e.target.value })
          }
        />

        <input
          placeholder="Email"
          value={form.email}
          onChange={(e) =>
            setForm({ ...form, email: e.target.value })
          }
        />

        <input
          placeholder="Roll No"
          value={form.rollNo}
          onChange={(e) =>
            setForm({ ...form, rollNo: e.target.value })
          }
        />

        <select
          value={form.gender}
          onChange={(e) =>
            setForm({ ...form, gender: e.target.value })
          }
        >
          <option value="">Gender</option>
          <option value="male">Male</option>
          <option value="female">Female</option>
        </select>

        <select
          value={form.department}
          onChange={(e) =>
            setForm({ ...form, department: e.target.value })
          }
        >
          <option value="">Select Department</option>
          {DEPARTMENT_OPTIONS.map((dept) => (
            <option key={dept} value={dept}>{dept}</option>
          ))}
        </select>

        <label>Courses</label>
        <div className="checkbox-group">
          {COURSE_OPTIONS.map((c) => (
            <label key={c}>
              <input
                type="checkbox"
                checked={form.courses.includes(c)}
                onChange={() => handleCheckbox(c)}
              />
              {c}
            </label>
          ))}
        </div>

        <button disabled={loading}>
          {loading ? "Updating..." : "Update Student"}
        </button>
      </form>

      <span className="close" onClick={onClose}>
        ✖
      </span>
    </div>
  );
}
