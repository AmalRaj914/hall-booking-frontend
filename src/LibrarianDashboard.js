import React, { useState, useEffect } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import { ToastContainer, toast } from "react-toastify";
import "react-toastify/dist/ReactToastify.css";
import "./LibrarianDashboard.css";

function LibrarianDashboard() {
  const [showForm, setShowForm] = useState(false);
  const [complaints, setComplaints] = useState([]);
  const [loading, setLoading] = useState(false);

  const [hallName, setHallName] = useState("");
  const [departmentName, setDepartmentName] = useState("");
  const [description, setDescription] = useState("");

  const navigate = useNavigate();

  const librarianId = localStorage.getItem("librarianId") || 1;

  // Logout
  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  // 🔁 Auto fetch complaints every 5 seconds
  useEffect(() => {
    fetchComplaints(); // initial load

    const interval = setInterval(() => {
      fetchComplaints();
    }, 5000); // 5 seconds auto refresh

    return () => clearInterval(interval); // cleanup
  }, []);

  // Fetch complaints
  const fetchComplaints = async () => {
    try {
      setLoading(true);

      const res = await axios.get(
        `http://127.0.0.1:8000/librarian-complaints/${librarianId}/`
      );

      const sortedComplaints = res.data.sort((a, b) => {
        if (a.admin_response && !b.admin_response) return -1;
        if (!a.admin_response && b.admin_response) return 1;
        return b.id - a.id;
      });

      setComplaints(sortedComplaints);
    } catch (error) {
      toast.error("Failed to load complaints");
      console.error(error);
    } finally {
      setLoading(false);
    }
  };

  // Submit complaint
  const handleSubmit = async (e) => {
    e.preventDefault();

    const payload = {
      librarian: librarianId,
      hall_name: hallName,
      department_name: departmentName,
      damage_description: description,
    };

    try {
      await axios.post("http://127.0.0.1:8000/send-complaint/", payload);

      toast.success("Complaint submitted successfully!");

      setHallName("");
      setDepartmentName("");
      setDescription("");
      setShowForm(false);

      fetchComplaints(); // refresh list immediately
    } catch (error) {
      toast.error("Failed to submit complaint");
      console.error(error);
    }
  };

  return (
    <div className="dashboard-container">

      <ToastContainer position="top-right" autoClose={3000} />

      {/* Top Bar */}
      <div className="top-bar">
        <h1 className="dashboard-title">Librarian Dashboard</h1>
        <button className="logout-btn" onClick={logout}>
          Logout
        </button>
      </div>

      {/* Raise Complaint Button */}
      <button className="raise-btn" onClick={() => setShowForm(!showForm)}>
        {showForm ? "Close Complaint Form" : "Raise Complaint"}
      </button>

      {/* Complaint Form */}
      {showForm && (
        <div className="form-card">
          <h3>Raise Damage Complaint</h3>

          <form onSubmit={handleSubmit}>
            <input
              type="text"
              placeholder="Hall Name"
              value={hallName}
              onChange={(e) => setHallName(e.target.value)}
              required
            />

            <input
              type="text"
              placeholder="Department Name"
              value={departmentName}
              onChange={(e) => setDepartmentName(e.target.value)}
              required
            />

            <textarea
              placeholder="Damage Description"
              value={description}
              onChange={(e) => setDescription(e.target.value)}
              required
            ></textarea>

            <button type="submit" className="submit-btn">
              Submit Complaint
            </button>
          </form>
        </div>
      )}

      {/* Complaints Table */}
      <h2 className="section-title">My Complaints</h2>

      {loading ? (
        <p>Loading complaints...</p>
      ) : complaints.length === 0 ? (
        <p>No complaints submitted yet.</p>
      ) : (
        <table className="complaint-table">
          <thead>
            <tr>
              <th>S.No</th>
              <th>Hall Name</th>
              <th>Department</th>
              <th>Complaint Raised</th>
              <th>Status</th>
              <th>Admin Reply</th>
            </tr>
          </thead>

          <tbody>
            {complaints.map((c, index) => (
              <tr key={c.id}>
                <td>{index + 1}</td>
                <td>{c.hall_name}</td>
                <td>{c.department_name}</td>
                <td>{c.damage_description}</td>
                <td>
                  <span className={`status ${c.status.toLowerCase()}`}>
                    {c.status}
                  </span>
                </td>
                <td>{c.admin_response || "Waiting for reply..."}</td>
              </tr>
            ))}
          </tbody>
        </table>
      )}

    </div>
  );
}

export default LibrarianDashboard;
