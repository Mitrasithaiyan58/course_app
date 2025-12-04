import React, { useState, useEffect } from "react";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import axios from "axios";
import "./Reports.css"; // Assuming we'll create this

const Reports = () => {
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    fetchCourses();
    fetchUsers();
    fetchEnrollments();
  }, []);

  const fetchCourses = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/courses");
      setCourses(res.data || []);
    } catch (err) {
      console.error("Error fetching courses:", err);
    }
  };

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/users");
      setUsers(res.data || []);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const fetchEnrollments = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/enrollments");
      setEnrollments(res.data || []);
    } catch (err) {
      console.error("Error fetching enrollments:", err);
    }
  };

  const totalCourses = courses.length;
  const activeCourses = courses.filter((c) => c.isActive === true || c.active === true).length;
  const totalUsers = users.length;
  const activeUsers = users.filter((u) => u.isActive === true).length;

  // User role distribution data for pie chart
  const userRoleData = [
    { name: 'Admin', value: users.filter(u => u.role === 'ADMIN').length, color: '#3f51b5' },
    { name: 'Student', value: users.filter(u => u.role === 'STUDENT').length, color: '#4caf50' },
    { name: 'Trainer', value: users.filter(u => u.role === 'TRAINER').length, color: '#ff9800' },
    { name: 'Training Manager', value: users.filter(u => u.role === 'TRAINING_MANAGER').length, color: '#9c27b0' }
  ];

  // Enrollment statistics
  const totalEnrollments = enrollments.length;
  const courseEnrollmentCounts = enrollments.reduce((acc, enrollment) => {
    acc[enrollment.courseId] = (acc[enrollment.courseId] || 0) + 1;
    return acc;
  }, {});
  const topEnrolledCourses = Object.entries(courseEnrollmentCounts)
    .sort(([,a], [,b]) => b - a)
    .slice(0, 5)
    .map(([courseId, count]) => {
      const course = courses.find(c => c.id === parseInt(courseId));
      return { name: course ? course.title : `Course ${courseId}`, enrollments: count };
    });

  return (
    <div className="reports">
      <h2>Reports Dashboard</h2>
      <p>Comprehensive reports on system performance and data.</p>

      {/* Stats Cards */}
      <div className="reports-stats">
        <div className="stat-card">
          <h3>Total Users</h3>
          <p>{totalUsers}</p>
        </div>
        <div className="stat-card">
          <h3>Active Users</h3>
          <p>{activeUsers}</p>
        </div>
        <div className="stat-card">
          <h3>Total Courses</h3>
          <p>{totalCourses}</p>
        </div>
        <div className="stat-card">
          <h3>Active Courses</h3>
          <p>{activeCourses}</p>
        </div>
        <div className="stat-card">
          <h3>Total Enrollments</h3>
          <p>{totalEnrollments}</p>
        </div>
      </div>

      {/* Charts */}
      <div className="reports-charts">
        <div className="chart-section">
          <h3>User Role Distribution</h3>
          <ResponsiveContainer width="100%" height={300}>
            <PieChart>
              <Pie
                data={userRoleData}
                cx="50%"
                cy="50%"
                labelLine={false}
                label={({ name, percent }) => `${name} ${(percent * 100).toFixed(0)}%`}
                outerRadius={80}
                fill="#8884d8"
                dataKey="value"
              >
                {userRoleData.map((entry, index) => (
                  <Cell key={`cell-${index}`} fill={entry.color} />
                ))}
              </Pie>
              <Tooltip />
            </PieChart>
          </ResponsiveContainer>
        </div>

        <div className="chart-section">
          <h3>Top Enrolled Courses</h3>
          <ResponsiveContainer width="100%" height={300}>
            <BarChart data={topEnrolledCourses}>
              <CartesianGrid strokeDasharray="3 3" />
              <XAxis dataKey="name" />
              <YAxis />
              <Tooltip />
              <Bar dataKey="enrollments" fill="#8884d8" />
            </BarChart>
          </ResponsiveContainer>
        </div>
      </div>
    </div>
  );
};

export default Reports;
