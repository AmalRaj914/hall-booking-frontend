import React, { useEffect, useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./AdminDashboard.css";

function AdminDashboard() {
  const [bookings, setBookings] = useState([]);
  const [complaints, setComplaints] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showComplaints, setShowComplaints] = useState(false);

  const [replyData, setReplyData] = useState({});
  const [statusData, setStatusData] = useState({});

  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  // ---------------- FETCH FUNCTIONS ----------------

  const fetchBookings = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/admin-bookings/");
      setBookings(res.data);
    } catch (err) {
      console.error("Error fetching bookings", err);
    }
  };

  // Fetch complaints (latest first)
  const fetchComplaints = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/complaints/");

      const sorted = res.data.sort(
        (a, b) => new Date(b.created_at) - new Date(a.created_at)
      );

      setComplaints(sorted);
    } catch (err) {
      console.error("Error fetching complaints", err);
    }
  };

  const fetchNotifications = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/notifications/");
      setNotifications(res.data);
    } catch (err) {
      console.error("Error fetching notifications", err);
    }
  };

  // ---------------- AUTO REFRESH (AJAX POLLING) ----------------

  useEffect(() => {
    fetchBookings();
    fetchComplaints();
    fetchNotifications();

    const interval = setInterval(() => {
      fetchBookings();
      fetchComplaints();
      fetchNotifications();
    }, 5000); // every 5 seconds

    return () => clearInterval(interval);
  }, []);

  // ---------------- ACTIONS ----------------

  const approveBooking = async (id) => {
    try {
      await axios.post(`http://127.0.0.1:8000/api/approve-booking/${id}/`);
      alert("Booking Approved");
      fetchBookings();
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const rejectBooking = async (id) => {
    try {
      await axios.post(`http://127.0.0.1:8000/api/reject-booking/${id}/`);
      alert("Booking Rejected");
      fetchBookings();
      fetchNotifications();
    } catch (err) {
      console.error(err);
    }
  };

  const handleReply = async (id) => {
    try {
      await axios.put(`http://127.0.0.1:8000/reply-complaint/${id}/`, {
        admin_response: replyData[id],
        status: statusData[id] || "Pending",
      });

      alert("Reply Sent");

      setReplyData({ ...replyData, [id]: "" });
      setStatusData({ ...statusData, [id]: "Pending" });

      fetchComplaints();
    } catch (err) {
      console.error("Error sending reply", err);
    }
  };

  // ---------------- UI ----------------

  return (
    <div className="admin-dashboard">

      {/* HEADER */}
      <div className="admin-header">
        <h1>🛠 Admin Dashboard</h1>
        <button onClick={logout}>Logout</button>
      </div>

      {/* Notifications */}
      <div className="notification-section">
        <h2>🔔 Notifications</h2>
        {notifications.length === 0 ? (
          <p>No notifications</p>
        ) : (
          notifications.map((n) => (
            <div key={n.id} className="notification-card">
              <p>{n.message}</p>
              <small>{n.created_at}</small>
            </div>
          ))
        )}
      </div>

      <button
        className="toggle-btn"
        onClick={() => setShowComplaints(!showComplaints)}
      >
        {showComplaints ? "⬅ Back to Bookings" : "📨 View Complaints"}
      </button>

      {/* BOOKINGS TABLE */}
      {!showComplaints && (
        <div className="table-card">
          <h2>Hall Bookings</h2>

          <table>
            <thead>
              <tr>
                <th>Faculty</th>
                <th>Hall</th>
                <th>Date</th>
                <th>Hours</th>
                <th>Status</th>
                <th>Action</th>
              </tr>
            </thead>

            <tbody>
              {bookings.map((b) => (
                <tr key={b.id}>
                  <td>{b.faculty_name}</td>
                  <td>{b.hall}</td>
                  <td>{b.date}</td>
                  <td>{b.hours.join(", ")}</td>
                  <td>{b.status}</td>
                  <td>
                    {b.status === "Pending" && (
                      <>
                        <button onClick={() => approveBooking(b.id)}>
                          Approve
                        </button>
                        <button onClick={() => rejectBooking(b.id)}>
                          Reject
                        </button>
                      </>
                    )}
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

      {/* COMPLAINTS TABLE */}
      {showComplaints && (
        <div className="table-card">
          <h2>Damage Complaints</h2>

          <table>
            <thead>
              <tr>
                <th>Hall</th>
                <th>Department</th>
                <th>Description</th>
                <th>Status</th>
                <th>Reply</th>
                <th>Update</th>
              </tr>
            </thead>

            <tbody>
              {complaints.map((c) => (
                <tr key={c.id}>
                  <td>{c.hall_name}</td>
                  <td>{c.department_name}</td>
                  <td>{c.damage_description}</td>
                  <td>{c.status}</td>

                  <td>
                    <textarea
                      placeholder="Type reply..."
                      value={replyData[c.id] || ""}
                      onChange={(e) =>
                        setReplyData({ ...replyData, [c.id]: e.target.value })
                      }
                    />
                  </td>

                  <td>
                    <select
                      value={statusData[c.id] || "Pending"}
                      onChange={(e) =>
                        setStatusData({ ...statusData, [c.id]: e.target.value })
                      }
                    >
                      <option value="Pending">Pending</option>
                      <option value="In Review">In Review</option>
                      <option value="Resolved">Resolved</option>
                    </select>

                    <br /><br />

                    <button onClick={() => handleReply(c.id)}>
                      Send Reply
                    </button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
      )}

    </div>
  );
}

export default AdminDashboard;
