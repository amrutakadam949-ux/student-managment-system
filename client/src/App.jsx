
import { useEffect, useState } from "react";
import axios from "axios";
import "./App.css";

const API = "http://localhost:5000/api/students";

function App() {
    const [students, setStudents] = useState([]);
    const [name, setName] = useState("");
    const [email, setEmail] = useState("");
    const [course, setCourse] = useState("");
    const [search, setSearch] = useState("");
    const [editId, setEditId] = useState(null);
    const [loading, setLoading] = useState(false);

    // Fetch Students
    const fetchStudents = async () => {
        try {
            const response = await axios.get(API);
            setStudents(response.data);
        } catch (error) {
            console.error("Fetch Error:", error.message);
        }
    };

    useEffect(() => {
        fetchStudents();
    }, []);

    // Clear Form
    const clearForm = () => {
        setName("");
        setEmail("");
        setCourse("");
        setEditId(null);
    };

    // Add or Update Student
    const handleSubmit = async (e) => {
        e.preventDefault();
        setLoading(true);

        try {
            const studentData = {
                name: name.trim(),
                email: email.trim(),
                course: course.trim()
            };

            if (editId) {
                await axios.put(`${API}/${editId}`, studentData);
                alert("Student updated successfully!");
            } else {
                await axios.post(API, studentData);
                alert("Student added successfully!");
            }

            clearForm();
            await fetchStudents();

        } catch (error) {
            alert(
                error.response?.data?.message ||
                "Something went wrong!"
            );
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
            await axios.delete(`${API}/${id}`);
            alert("Student deleted successfully!");
            await fetchStudents();
        } catch (error) {
            alert("Unable to delete student!");
        }
    };

    // Search Students
    const filteredStudents = students.filter((student) =>
        student.name.toLowerCase().includes(search.toLowerCase()) ||
        student.email.toLowerCase().includes(search.toLowerCase())
    );

    return (
        <div className="app">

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
                            {new Set(students.map(s => s.course)).size}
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

                    <form onSubmit={handleSubmit}>

                        <input
                            type="text"
                            placeholder="Student Name"
                            value={name}
                            onChange={(e) => setName(e.target.value)}
                            required
                        />

                        <input
                            type="email"
                            placeholder="Email Address"
                            value={email}
                            onChange={(e) => setEmail(e.target.value)}
                            required
                        />

                        <input
                            type="text"
                            placeholder="Course Name"
                            value={course}
                            onChange={(e) => setCourse(e.target.value)}
                            required
                        />

                        <button type="submit" disabled={loading}>
                            {loading
                                ? "Please wait..."
                                : editId
                                ? "Update Student"
                                : "Add Student"}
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

                    </form>

                </section>

                <section className="table-section">

                    <h2>👨‍🎓 Student List</h2>

                    <input
                        className="search"
                        type="text"
                        placeholder="Search by name or email..."
                        value={search}
                        onChange={(e) => setSearch(e.target.value)}
                    />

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
                                            onClick={() =>
                                                handleDelete(student._id)
                                            }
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
