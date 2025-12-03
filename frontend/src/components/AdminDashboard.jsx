import React, { useState, useEffect } from "react";
import { FaUsers, FaBook, FaUserCheck, FaChartLine } from "react-icons/fa";
import axios from "axios";

const AdminDashboard = () => {
  const [courses, setCourses] = useState([]);

  useEffect(() => {
    fetchCourses();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/courses");
      setCourses(res.data || []);
    } catch (err) {
      console.error("Error fetching courses:", err);
    }
  };

  const totalCourses = courses.length;
  const activeCourses = courses.filter((c) => c.isActive === true || c.active === true).length;
  // Placeholder for user stats - would need user API
  const totalUsers = 50; // Placeholder
  const activeUsers = 35; // Placeholder

  return (
    <div className="home">
      <h2>Welcome to Admin Dashboard!</h2>
      <p>Monitor system performance and manage users.</p>

      <div className="home-stats">
        <div className="stat-card">
          <div className="stat-icon"><FaUsers size={30} color="#3f51b5" /></div>
          <h3>Total Users</h3>
          <p>{totalUsers}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><FaUserCheck size={30} color="#4caf50" /></div>
          <h3>Active Users</h3>
          <p>{activeUsers}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><FaBook size={30} color="#ff9800" /></div>
          <h3>Total Courses</h3>
          <p>{totalCourses}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><FaChartLine size={30} color="#9c27b0" /></div>
          <h3>Active Courses</h3>
          <p>{activeCourses}</p>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
