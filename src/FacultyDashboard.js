import React, { useState, useEffect, useRef } from "react";
import axios from "axios";
import DatePicker from "react-datepicker";
import { useNavigate } from "react-router-dom";
import "react-datepicker/dist/react-datepicker.css";
import "./HallBooking.css";

function HallBookingPage() {

  const navigate = useNavigate();

  const logout = () => {
    localStorage.clear();
    navigate("/");
  };

  const initialFormState = {
    date: null,
    faculty_name: "",
    department: "",
    year: "",
    program: "",
    students: "",
    hall: "",
    hours: [],
  };

  const [formData, setFormData] = useState(initialFormState);
  const [availableHalls, setAvailableHalls] = useState([]);
  const [bookedHours, setBookedHours] = useState([]);
  const [notifications, setNotifications] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [message, setMessage] = useState("");

  const notifRef = useRef(null);

  // ================= FETCH HALLS =================
  useEffect(() => {
    axios.get("http://127.0.0.1:8000/api/halls/")
      .then(res => setAvailableHalls(res.data))
      .catch(err => console.error("Hall fetch error:", err));
  }, []);

  // ================= FETCH NOTIFICATIONS =================
  const fetchNotifications = async () => {
    try {
      const res = await axios.get("http://127.0.0.1:8000/api/notifications/");
      setNotifications(res.data);
    } catch (err) {
      console.error("Notification fetch error:", err);
    }
  };

  useEffect(() => {
    fetchNotifications();
    const interval = setInterval(fetchNotifications, 5000);
    return () => clearInterval(interval);
  }, []);

  // ================= FORMAT DATE =================
  const formatDate = (date) => {
    const y = date.getFullYear();
    const m = String(date.getMonth() + 1).padStart(2, "0");
    const d = String(date.getDate()).padStart(2, "0");
    return `${y}-${m}-${d}`;
  };

  // ================= FETCH BOOKED HOURS =================
  const fetchBookedHours = async (hallId, date) => {
    try {
      const res = await axios.get(
        "http://127.0.0.1:8000/api/booked-hours/",
        { params: { hall: hallId, date } }
      );
      setBookedHours(res.data.sort((a, b) => a - b));
    } catch (err) {
      console.error("Booked hours error:", err);
    }
  };

  // ================= INPUT HANDLERS =================
  const handleInputChange = (e) => {
    const { name, value } = e.target;

    setFormData(prev => ({
      ...prev,
      [name]: value,
      hours: name === "hall" ? [] : prev.hours,
    }));

    if (name === "hall" && formData.date) {
      fetchBookedHours(value, formatDate(formData.date));
    }
  };

  const handleDateChange = (date) => {
    setFormData(prev => ({ ...prev, date, hours: [] }));
    if (formData.hall) {
      fetchBookedHours(formData.hall, formatDate(date));
    }
  };

  const handleHourChange = (e) => {
    const hour = parseInt(e.target.value);

    if (bookedHours.includes(hour)) {
      setMessage("⏳ This slot is waiting for admin approval");
      return;
    }

    setFormData(prev => ({
      ...prev,
      hours: e.target.checked
        ? [...prev.hours, hour]
        : prev.hours.filter(h => h !== hour),
    }));
  };

  // ================= SUBMIT =================
  const handleSubmit = async (e) => {
    e.preventDefault();
    setMessage("");

    if (!formData.date || formData.hours.length === 0) {
      setMessage("Please select date and at least one hour");
      return;
    }

    const payload = { ...formData, date: formatDate(formData.date) };

    try {
      const res = await axios.post(
        "http://127.0.0.1:8000/api/book-hall/",
        payload
      );

      setMessage(res.data.message);
      setFormData(initialFormState);
      setBookedHours([]);

    } catch (err) {
      if (err.response && err.response.data && err.response.data.error) {
        setMessage(err.response.data.error);
      } else {
        setMessage("Booking failed");
      }
    }
  };

  // ================= MARK NOTIFICATION READ =================
  const markAsRead = async (id) => {
    try {
      await axios.post(`http://127.0.0.1:8000/api/notifications/read/${id}/`);
      setNotifications(prev => prev.filter(n => n.id !== id));
    } catch (err) {
      console.error("Mark read error:", err);
    }
  };

  const unreadCount = notifications.length;

  // ================= RENDER =================
  return (
    <>
      <div className="top-bar">
        <h2>Hall Booking System</h2>

        <div style={{ display: "flex", alignItems: "center", gap: "15px" }}>
          <div
            className="notification-icon"
            onClick={() => setShowNotifications(!showNotifications)}
          >
            🔔 {unreadCount > 0 && <span className="badge">{unreadCount}</span>}
          </div>

          <button className="logout-btn" onClick={logout}>Logout</button>
        </div>
      </div>

      {showNotifications && (
        <div className="notification-dropdown" ref={notifRef}>
          <h4>Notifications</h4>
          {notifications.length === 0 ? (
            <p>No notifications</p>
          ) : (
            notifications.map(note => (
              <div key={note.id} className="notification-item">
                <p>{note.message}</p>
                <small>{new Date(note.created_at).toLocaleString()}</small>
                <button className="mark-done-btn" onClick={() => markAsRead(note.id)}>
                  Mark as Done
                </button>
              </div>
            ))
          )}
        </div>
      )}

      <div className="booking-container">
        <div className="booking-card">
          <h3>Hall Booking Form</h3>

          <form onSubmit={handleSubmit}>
            <DatePicker
              selected={formData.date}
              onChange={handleDateChange}
              minDate={new Date()}
              dateFormat="yyyy-MM-dd"
              placeholderText="Select Date"
              required
            />

            <select name="hall" value={formData.hall} onChange={handleInputChange} required>
              <option value="">Select Hall</option>
              {availableHalls.map(hall => (
                <option key={hall.id} value={hall.id}>{hall.name}</option>
              ))}
            </select>

            <input name="faculty_name" placeholder="Faculty Name" value={formData.faculty_name} onChange={handleInputChange} required />

            <select name="department" value={formData.department} onChange={handleInputChange} required>
              <option value="">Department</option>
              <option value="BCA">BCA</option>
              <option value="BSc CS">BSc CS</option>
              <option value="BBA">BBA</option>
            </select>

            <select name="year" value={formData.year} onChange={handleInputChange} required>
              <option value="">Year</option>
              <option value="I">I</option>
              <option value="II">II</option>
              <option value="III">III</option>
            </select>

            <input name="program" placeholder="Program" value={formData.program} onChange={handleInputChange} required />

            <input type="number" name="students" placeholder="Number of Students" value={formData.students} onChange={handleInputChange} required />

            {formData.hall && formData.date && (
              <div className="hours">
                {[1,2,3,4,5,6].map(h => (
                  <label key={h}>
                    <input
                      type="checkbox"
                      value={h}
                      onChange={handleHourChange}
                      disabled={bookedHours.includes(h)}
                    />
                    Hour {h}
                  </label>
                ))}
              </div>
            )}

            {message && <p style={{ color: "red", marginTop: "10px" }}>{message}</p>}

            <button type="submit">Book Hall</button>
          </form>
        </div>
      </div>
    </>
  );
}

export default HallBookingPage;
