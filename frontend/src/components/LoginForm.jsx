import React, { useState } from "react";
import { useNavigate, Link } from "react-router-dom";
import axios from "axios";
import "./LoginForm.css";   // ✅ import css

const LoginForm = () => {
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const navigate = useNavigate();

  const handleSubmit = async (e) => {
    e.preventDefault();

    try {
      const response = await axios.post("http://localhost:8080/api/users/login", {
        email,
        password,
      });

      const user = response.data;
      localStorage.setItem("role", user.role);
      localStorage.setItem("userId", user.id);
      alert("Login Successful ✅");
      if (user.role === "ADMIN") {
        navigate("/admin-dashboard");
      } else if (user.role === "TRAINER") {
        navigate("/trainer-dashboard");
      } else if (user.role === "STUDENT") {
        navigate("/student-dashboard");
      } else {
        alert("Unknown role ❌");
      }
    } catch (error) {
      console.error("Login error:", error);
      alert(error.response?.data || "Invalid credentials ❌");
    }
  };

  return (
    <div className="login-container">
      <div className="login-box">
        <h2>Login</h2>
        <form onSubmit={handleSubmit}>
          <input
            type="email"
            placeholder="Enter Email"
            value={email}
            onChange={(e) => setEmail(e.target.value)}
            required
          />

          <input
            type="password"
            placeholder="Enter Password"
            value={password}
            onChange={(e) => setPassword(e.target.value)}
            required
          />



          <button type="submit">Login</button>
        </form>
        <p>
          Don't have an account? <Link to="/signup">Sign up here</Link>
        </p>
      </div>
    </div>
  );
};

export default LoginForm;