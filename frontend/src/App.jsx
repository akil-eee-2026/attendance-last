import { useEffect, useState } from "react";
import "./App.css";

function App() {
  const [students, setStudents] = useState([]);

  useEffect(() => {
    getStudents();
  }, []);

  const APP_URL=import.meta.env.VITE_API_URL || "http://localhost:3000";
  // GET STUDENTS + ATTENDANCE
  const getStudents = async () => {
    try {
      const [studentsRes, attendanceRes] = await Promise.all([
       // fetch("http://localhost:3000/students"),
       fetch('${APP_URL}/students'),
       // fetch("http://localhost:3000/attendance/today"),
       fetch('${APP_URL}/attendance'),
      ]);

      const studentsData = await studentsRes.json();
      const attendanceData = await attendanceRes.json();

      const attendanceMap = {};

      attendanceData.forEach((record) => {
        const sId = record.studentId._id || record.studentId;
        attendanceMap[sId] = record.status;
      });

      const updatedStudents = studentsData.map((student) => ({
        ...student,
        attendance: attendanceMap[student._id] || "",
        animate: "", // 👈 animation state added
      }));

      setStudents(updatedStudents);
    } catch (err) {
      console.log("Error fetching data:", err);
    }
  };

  // SAVE TO BACKEND
  const saveAttendance = async (studentId, status) => {
    try {
      await fetch(
        '${API_URL}/attendance',
        {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          studentId,
          status,
          date: new Date().toISOString().split("T")[0],
        }),
      });

      console.log("Attendance Saved");
    } catch (err) {
      console.log("Error saving attendance:", err);
    }
  };

  // MARK + ANIMATION
  const markAttendance = (id, status) => {
    setStudents((prev) =>
      prev.map((student) =>
        student._id === id
          ? { ...student, attendance: status, animate: status }
          : student
      )
    );

    // remove animation after 400ms
    setTimeout(() => {
      setStudents((prev) =>
        prev.map((student) =>
          student._id === id ? { ...student, animate: "" } : student
        )
      );
    }, 400);
  };

  // COUNTS
  const presentCount = students.filter(
    (student) => student.attendance === "P"
  ).length;

  const absentCount = students.filter(
    (student) => student.attendance === "A"
  ).length;

  // RESET
  const resetAttendance = async () => {
    try {
      const response = await fetch('${APP_URL}/attendance/today',
        { method: "DELETE" }
      );

      if (!response.ok) throw new Error("Failed");

      setStudents((prev) =>
        prev.map((student) => ({
          ...student,
          attendance: "",
          animate: "",
        }))
      );
    } catch (err) {
      console.log("Error resetting:", err);
    }
  };

  return (
    <div className="container">
      <h1>Attendance Management System</h1>

      {/* SUMMARY */}
      <div className="summary">
        <h3>Present: {presentCount}</h3>
        <h3>Absent: {absentCount}</h3>

        <button className="reset-btn" onClick={resetAttendance}>
          Reset All
        </button>
      </div>

      {/* TABLE */}
      <table>
        <thead>
          <tr>
            <th>Roll No</th>
            <th>Name</th>
            <th>Actions</th>
            <th>Status</th>
          </tr>
        </thead>

        <tbody>
          {students.length === 0 ? (
            <tr>
              <td colSpan="4" style={{ textAlign: "center" }}>
                No Students Found
              </td>
            </tr>
          ) : (
            students.map((student) => (
              <tr key={student._id}>
                <td>{student.rollNo}</td>
                <td>{student.name}</td>

                {/* ACTION BUTTONS */}
                <td>
                  <button
                    className={`present-btn ${
                      student.attendance === "P" ? "active-p" : ""
                    } ${student.animate === "P" ? "animate-p" : ""}`}
                    onClick={() => {
                      markAttendance(student._id, "P");
                      saveAttendance(student._id, "P");
                    }}
                  >
                    P
                  </button>

                  <button
                    className={`absent-btn ${
                      student.attendance === "A" ? "active-a" : ""
                    } ${student.animate === "A" ? "animate-a" : ""}`}
                    onClick={() => {
                      markAttendance(student._id, "A");
                      saveAttendance(student._id, "A");
                    }}
                  >
                    A
                  </button>
                </td>

                {/* STATUS */}
                <td>{student.attendance || "-"}</td>
              </tr>
            ))
          )}
        </tbody>
      </table>
    </div>
  );
}

export default App;