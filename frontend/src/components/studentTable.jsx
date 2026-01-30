export default function StudentTable({ students, onUpdate }) {
  if (!students.length) {
    return <p className="empty-text">No students found</p>;
  }

  return (
    <table className="student-table">
      <thead>
        <tr>
          <th>Name</th>
          <th>Email</th>
          <th>Course</th>
          <th>Department</th>
          <th>Gender</th>
          <th>Roll No</th>
          <th>Action</th>
        </tr>
      </thead>

      <tbody>
        {students.map((s) => (
          <tr key={s._id}>
            <td>{s.user.name}</td>
            <td>{s.user.email}</td>
            <td>{s.courses}</td>
            <td>{s.department}</td>
            <td>{s.gender}</td>
            <td>{s.rollNo}</td>
            <td>
              <button 
                className="update-btn"
                onClick={() => onUpdate(s)}
                style={{
                  padding: '6px 12px',
                  backgroundColor: '#1890ff',
                  color: '#fff',
                  border: 'none',
                  borderRadius: '4px',
                  cursor: 'pointer',
                  fontSize: '14px'
                }}
              >
                Update
              </button>
            </td>
          </tr>
        ))}
      </tbody>
    </table>
  );
}
