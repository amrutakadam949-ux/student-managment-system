import { useEffect, useState } from "react";
import axios from "axios";
import { z } from "zod";
import "./App.css";

// API base URL from environment (falls back to localhost:5000 in dev)
const API = import.meta.env.VITE_API_URL || "http://localhost:5000/api/students";

// Validation schema for student data
const studentSchema = z.object({
  name: z.string().trim().min(2, { message: "Name must be at least 2 characters" }).max(100),
  email: z.string().trim().email({ message: "Please provide a valid email address" }).max(100),
  course: z.string().trim().min(2, { message: "Course must be at least 2 characters" }).max(100),
});

function App() {
  const [students, setStudents] = useState([]);
  const [name, setName] = useState("");
  const [email, setEmail] = useState("");
  const [course, setCourse] = useState("");
  const [search, setSearch] = useState("");
  const [editId, setEditId] = useState(null);
  const [loading, setLoading] = useState(false);
  const [formErrors, setFormErrors] = useState({});
  const [toasts, setToasts] = useState([]);

  // Add a toast notification
  const addToast = (message, type = "success") => {
    const id = Date.now();
    setToasts((prev) => [...prev, { id, message, type }]);
    setTimeout(() => {
      setToasts((prev) => prev.filter((t) => t.id !== id));
    }, 4000);
  };

  const removeToast = (id) => {
    setToasts((prev) => prev.filter((t) => t.id !== id));
  };

  // Load students from backend
  const loadStudents = async () => {
    try {
      const response = await axios.get(API, { params: search ? { search } : undefined });
      setStudents(response.data);
      setFormErrors({});
    } catch (err) {
      console.error("Fetch Error:", err.message);
      addToast(`Failed to load students. Please try again.`, "error");
    }
  };

  useEffect(() => {
    loadStudents();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, []);

  // Clear Form
  const clearForm = () => {
    setName("");
    setEmail("");
    setCourse("");
    setEditId(null);
    setFormErrors({});
  };

  // Validate form before submitting
  const validateForm = () => {
    try {
      studentSchema.parse({ name, email, course });
      setFormErrors({});
      return true;
    } catch (err) {
      const errors = {};
      err.errors.forEach((e) => {
        errors[e.path[0]] = e.message;
      });
      setFormErrors(errors);
      return false;
    }
  };

  // Add or Update Student
  const handleSubmit = async (e) => {
    e.preventDefault();

    if (!validateForm()) return;

    setLoading(true);

    try {
      const studentData = {
        name: name.trim(),
        email: email.trim(),
        course: course.trim(),
      };

      if (editId) {
        await axios.put(`${API}/${editId}`, studentData);
        addToast("Student updated successfully!", "success");
      } else {
        await axios.post(API, studentData);
        addToast("Student added successfully!", "success");
      }

      clearForm();
      loadStudents();
    } catch (error) {
      let msg = "Something went wrong!";
      if (error.response && error.response.data && error.response.data.message) {
        msg = error.response.data.message;
      } else if (error.message) {
        msg = error.message;
      }
      addToast(msg, "error");
    } finally {
      setLoading(false);
    }
  };

  // Edit Student
  const handleEdit = (student) => {
    setName(student.name);
    setEmail(student.email);
    setCourse(student.course);
    setEditId(student._id);
  };

  // Delete Student
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      "Are you sure you want to delete this student?"
    );

    if (!confirmDelete) return;

    try {
      setLoading(true);
      await axios.delete(`${API}/${id}`);
      addToast("Student deleted successfully!", "success");
      loadStudents();
    } catch (err) {
      console.error("Delete Error:", err.message);
      addToast("Unable to delete student!", "error");
    } finally {
      setLoading(false);
    }
  };

  // Search Students (client-side filtering)
  const filteredStudents = students.filter((student) =>
    student.name.toLowerCase().includes(search.toLowerCase()) ||
    student.email.toLowerCase().includes(search.toLowerCase())
  );

  return (
    <div className="app">
      {/* Toast notifications */}
      <div className="toasts">
        {toasts.map((t) => (
          <div
            key={t.id}
            className={`toast ${t.type}`}
            onClick={() => removeToast(t.id)}
          >
            {t.message}
          </div>
        ))}
      </div>

      <aside className="sidebar">
        <h2>🎓 StudentHub</h2>

        <p className="menu-title">MAIN MENU</p>

        <div className="active">📊 Dashboard</div>
        <div>👨‍🎓 Students</div>
        <div>➕ Add Student</div>
        <div>⚙️ Settings</div>
      </aside>

      <main className="main">

        <header>
          <div>
            <h1>Student Dashboard</h1>
            <p>Welcome to Student Management System</p>
          </div>

          <span className="profile">Admin 👤</span>
        </header>

        <section className="cards">

          <div className="card purple">
            <h3>Total Students</h3>
            <h1>{students.length}</h1>
            <p>Registered Students</p>
          </div>

          <div className="card blue">
            <h3>Total Courses</h3>
            <h1>
              {new Set(students.map((s) => s.course)).size}
            </h1>
            <p>Available Courses</p>
          </div>

          <div className="card green">
            <h3>Active Students</h3>
            <h1>{students.length}</h1>
            <p>Currently Registered</p>
          </div>

        </section>

        <section className="form-section">

          <h2>
            {editId ? "✏️ Edit Student" : "➕ Add New Student"}
          </h2>

          <form onSubmit={handleSubmit} noValidate>

            <div className="form-group">
              <input
                type="text"
                placeholder="Student Name"
                value={name}
                onChange={(e) => setName(e.target.value)}
                required
                className={formErrors.name ? "error" : ""}
                aria-invalid={!!formErrors.name}
              />
              {formErrors.name && (
                <span className="error-text">{formErrors.name}</span>
              )}
            </div>

            <div className="form-group">
              <input
                type="email"
                placeholder="Email Address"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                required
                className={formErrors.email ? "error" : ""}
                aria-invalid={!!formErrors.email}
              />
              {formErrors.email && (
                <span className="error-text">{formErrors.email}</span>
              )}
            </div>

            <div className="form-group">
              <input
                type="text"
                placeholder="Course Name"
                value={course}
                onChange={(e) => setCourse(e.target.value)}
                required
                className={formErrors.course ? "error" : ""}
                aria-invalid={!!formErrors.course}
              />
              {formErrors.course && (
                <span className="error-text">{formErrors.course}</span>
              )}
            </div>

            <div className="form-actions">
              <button type="submit" disabled={loading}>
                {loading ? "Please wait..." : editId ? "Update Student" : "Add Student"}
              </button>

              {editId && (
                <button
                  type="button"
                  className="cancel"
                  onClick={clearForm}
                >
                  Cancel
                </button>
              )}
            </div>

          </form>

        </section>

        <section className="table-section">

          <h2>👨‍🎓 Student List</h2>

          <div className="search-wrapper">
            <input
              className="search"
              type="text"
              placeholder="Search by name or email..."
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
            {search && (
              <button
                type="button"
                className="clear-search"
                onClick={() => setSearch("")}
              >
                ✕
              </button>
            )}
          </div>

          <table>
            <thead>
              <tr>
                <th>Name</th>
                <th>Email</th>
                <th>Course</th>
                <th>Actions</th>
              </tr>
            </thead>

            <tbody>
              {filteredStudents.map((student) => (
                <tr key={student._id}>
                  <td>{student.name}</td>
                  <td>{student.email}</td>
                  <td>{student.course}</td>
                  <td>
                    <button
                      onClick={() => handleEdit(student)}
                    >
                      Edit
                    </button>

                    {" "}

                    <button
                      className="delete"
                      onClick={() => handleDelete(student._id)}
                    >
                      Delete
                    </button>
                  </td>
                </tr>
              ))}

              {filteredStudents.length === 0 && (
                <tr>
                  <td colSpan="4">
                    No students found
                  </td>
                </tr>
              )}
            </tbody>
          </table>

        </section>

      </main>
    </div>
  );
}

export default App;
