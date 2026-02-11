import React, { useState } from "react";
import axios from "axios";
import { useNavigate } from "react-router-dom";
import "./Login.css";

function Login() {
  const [role, setRole] = useState("");
  const [username, setUsername] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleLogin = async () => {
    if (!role || !username || !password) {
      alert("Please fill all fields");
      return;
    }

    try {
      const res = await axios.post("http://127.0.0.1:8000/api/login/", {
        role,
        username,
        password,
      });

      alert("Login Successful");

      // ✅ Save login info
      localStorage.setItem("isLoggedIn", "true");
      localStorage.setItem("role", res.data.role);
      localStorage.setItem("username", res.data.username);

      // ✅ Redirect based on role
      if (res.data.role === "admin") {
        navigate("/admin-dashboard");
      } else if (res.data.role === "librarian") {
        navigate("/librarian-dashboard");
      } else if (res.data.role === "faculty") {
        navigate("/faculty-dashboard");
      }

    } catch (error) {
      alert("Invalid credentials");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Hall Booking System</h2>

        <select onChange={(e) => setRole(e.target.value)}>
          <option value="">Select Role</option>
          <option value="admin">Admin</option>
          <option value="librarian">Librarian</option>
          <option value="faculty">Faculty</option>
        </select>

        <input
          type="text"
          placeholder="Username"
          onChange={(e) => setUsername(e.target.value)}
        />

        <input
          type="password"
          placeholder="Password"
          onChange={(e) => setPassword(e.target.value)}
        />

        <button onClick={handleLogin}>Login</button>
      </div>
    </div>
  );
}

export default Login;
