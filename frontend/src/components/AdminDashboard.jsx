import React, { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { FaUsers, FaBook, FaUserCheck, FaChartLine, FaPlus, FaList, FaCheck, FaTimes, FaClock, FaStar } from "react-icons/fa";
import { PieChart, Pie, Cell, ResponsiveContainer, BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip } from "recharts";
import axios from "axios";
import "./AdminDashboard.css";

const AdminDashboard = () => {
  const navigate = useNavigate();
  const [courses, setCourses] = useState([]);
  const [users, setUsers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [enrollments, setEnrollments] = useState([]);

  useEffect(() => {
    fetchCourses();
    fetchUsers();
    fetchTrainers();
    fetchEnrollments();

    const interval = setInterval(() => {
      fetchCourses();
      fetchUsers();
      fetchTrainers();
      fetchEnrollments();
    }, 10000); // Refresh every 10 seconds

    return () => clearInterval(interval); // Cleanup on unmount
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

  const fetchTrainers = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/trainers");
      setTrainers(res.data || []);
    } catch (err) {
      console.error("Error fetching trainers:", err);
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

  // Pending trainers
  const pendingTrainers = trainers.filter(t => t.approvalStatus === 'PENDING');

  // Recent activities (mock data for now - in real app, would sort by date)
  const recentActivities = [
    ...enrollments.slice(-3).map(e => ({ type: 'enrollment', message: `New enrollment in course ${e.courseId}`, time: '2 hours ago' })),
    ...users.slice(-2).map(u => ({ type: 'user', message: `New ${u.role.toLowerCase()} registered: ${u.username}`, time: '1 day ago' })),
    ...courses.slice(-1).map(c => ({ type: 'course', message: `New course added: ${c.title}`, time: '3 days ago' }))
  ].slice(-5);

  // Handle trainer approval
  const handleTrainerApproval = async (trainerId, status) => {
    try {
      await axios.put(`http://localhost:8080/api/trainers/${trainerId}`, { approvalStatus: status });
      fetchTrainers(); // Refresh the list
    } catch (err) {
      console.error("Error updating trainer status:", err);
    }
  };

  return (
    <div className="home">
      <h2>Welcome to Admin Dashboard!</h2>
      <p>Monitor system performance and manage users.</p>

      {/* Stats Cards */}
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
        <div className="stat-card">
          <div className="stat-icon"><FaList size={30} color="#e91e63" /></div>
          <h3>Total Enrollments</h3>
          <p>{totalEnrollments}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><FaClock size={30} color="#607d8b" /></div>
          <h3>Pending Trainers</h3>
          <p>{pendingTrainers.length}</p>
        </div>
      </div>

      {/* Dashboard Grid */}
      <div className="dashboard-grid">
        {/* User Role Distribution Chart */}
        <div className="dashboard-section">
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

        {/* Top Enrolled Courses */}
        <div className="dashboard-section">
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

        {/* Recent Activities */}
        <div className="dashboard-section">
          <h3>Recent Activities</h3>
          <div className="activities-list">
            {recentActivities.map((activity, index) => (
              <div key={index} className="activity-item">
                <FaClock className="activity-icon" />
                <div className="activity-content">
                  <p>{activity.message}</p>
                  <span className="activity-time">{activity.time}</span>
                </div>
              </div>
            ))}
          </div>
        </div>

        {/* Trainer Approval Management */}
        <div className="dashboard-section">
          <h3>Pending Trainer Approvals</h3>
          <div className="trainer-approvals">
            {pendingTrainers.length === 0 ? (
              <p>No pending approvals</p>
            ) : (
              pendingTrainers.map(trainer => (
                <div key={trainer.trainerId} className="trainer-item">
                  <div className="trainer-info">
                    <h4>{trainer.professionalName}</h4>
                    <p>{trainer.specializations}</p>
                    <p>Experience: {trainer.yearsExperience} years</p>
                  </div>
                  <div className="trainer-actions">
                    <button
                      className="approve-btn"
                      onClick={() => handleTrainerApproval(trainer.trainerId, 'APPROVED')}
                    >
                      <FaCheck /> Approve
                    </button>
                    <button
                      className="reject-btn"
                      onClick={() => handleTrainerApproval(trainer.trainerId, 'REJECTED')}
                    >
                      <FaTimes /> Reject
                    </button>
                  </div>
                </div>
              ))
            )}
          </div>
        </div>

        {/* Quick Actions Panel */}
        <div className="dashboard-section">
          <h3>Quick Actions</h3>
          <div className="quick-actions">
            <button className="action-btn" onClick={() => navigate('/add-course')}>
              <FaPlus /> Add Course
            </button>
            <button className="action-btn" onClick={() => navigate('/reports')}>
              <FaList /> View Reports
            </button>
            <button className="action-btn" onClick={() => navigate('/manage-users')}>
              <FaUsers /> Manage Users
            </button>
            <button className="action-btn" onClick={() => navigate('/admin-dashboard')}>
              <FaStar /> View Analytics
            </button>
          </div>
        </div>
      </div>
    </div>
  );
};

export default AdminDashboard;
