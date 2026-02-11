import React, { useEffect, useState } from "react";
import axios from "axios";

const Notification = () => {
  const [notifications, setNotifications] = useState([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    axios
      .get("http://127.0.0.1:8000/notifications/")
      .then((response) => {
        setNotifications(response.data);
        setLoading(false);
      })
      .catch((error) => {
        console.error("Error fetching notifications:", error);
        setLoading(false);
      });
  }, []);

  return (
    <div style={styles.container}>
      <h2 style={styles.heading}>🔔 Notifications</h2>

      {loading ? (
        <p>Loading notifications...</p>
      ) : notifications.length === 0 ? (
        <p>No notifications available</p>
      ) : (
        <ul style={styles.list}>
          {notifications.map((note) => (
            <li key={note.id} style={styles.item}>
              <strong>{note.message}</strong>
              <br />
              <small style={styles.time}>
                {new Date(note.created_at).toLocaleString()}
              </small>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
};

const styles = {
  container: {
    backgroundColor: "#f9f9f9",
    padding: "15px",
    borderRadius: "8px",
    maxWidth: "400px",
  },
  heading: {
    marginBottom: "10px",
  },
  list: {
    listStyleType: "none",
    padding: 0,
  },
  item: {
    backgroundColor: "#fff",
    padding: "10px",
    marginBottom: "8px",
    borderRadius: "5px",
    boxShadow: "0 0 5px rgba(0,0,0,0.1)",
  },
  time: {
    color: "#777",
  },
};

export default Notification;
