import React, { useState, useEffect, useCallback } from "react";
import { FaBookOpen, FaCheckCircle, FaClock, FaPlus } from "react-icons/fa";
import axios from "axios";
import "./StudentDashboard.css";

const StudentDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [enrolledCourses, setEnrolledCourses] = useState([]);
  const [userId, setUserId] = useState(null); // Assuming user ID is stored in localStorage or context

  const fetchCourses = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/courses");
      setCourses(res.data || []);
    } catch (err) {
      console.error("Error fetching courses:", err);
    }
  };

  const fetchEnrolledCourses = useCallback(async () => {
    if (!userId) return;
    try {
      const res = await axios.get(`http://localhost:8080/api/enrollments/student/${userId}`);
      setEnrolledCourses(res.data || []);
    } catch (err) {
      console.error("Error fetching enrolled courses:", err);
    }
  }, [userId]);

  useEffect(() => {
    // Assuming user ID is stored in localStorage after login
    const storedUserId = localStorage.getItem("userId");
    if (storedUserId) {
      setUserId(parseInt(storedUserId));
    }
  }, []);

  useEffect(() => {
    fetchCourses();
    if (userId) {
      fetchEnrolledCourses();
    }
  }, [userId, fetchEnrolledCourses]);

  const handleEnroll = async (courseId) => {
    if (!userId) {
      alert("Please log in to enroll in courses.");
      return;
    }
    try {
      const enrollment = {
        courseId: courseId,
        studentId: userId,
        enrollmentDate: new Date().toISOString(),
        status: "ENROLLED"
      };
      await axios.post("http://localhost:8080/api/enrollments", enrollment);
      alert("Successfully enrolled in the course!");
      fetchEnrolledCourses(); // Refresh enrolled courses
    } catch (err) {
      console.error("Error enrolling in course:", err);
      alert("Failed to enroll in the course. Please try again.");
    }
  };

  const availableCourses = courses.filter(c => c.isActive === true || c.active === true);
  const enrolledCourseIds = enrolledCourses.map(e => e.courseId);
  const unenrolledCourses = availableCourses.filter(c => !enrolledCourseIds.includes(c.courseId));

  return (
    <div className="student-dashboard">
      <h2>Welcome to Your Student Dashboard!</h2>
      <p>Explore courses and track your learning progress.</p>

      <div className="home-stats">
        <div className="stat-card">
          <div className="stat-icon"><FaBookOpen size={30} color="#3f51b5" /></div>
          <h3>Available Courses</h3>
          <p>{availableCourses.length}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><FaCheckCircle size={30} color="#4caf50" /></div>
          <h3>Enrolled Courses</h3>
          <p>{enrolledCourses.length}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><FaClock size={30} color="#ff9800" /></div>
          <h3>Pending Courses</h3>
          <p>{unenrolledCourses.length}</p>
        </div>
      </div>

      <div className="courses-section">
        <h3>All Available Courses</h3>
        {unenrolledCourses.length === 0 ? (
          <p>No courses available for enrollment.</p>
        ) : (
          <div className="course-grid">
            {unenrolledCourses.map((course) => (
              <div key={course.courseId} className="course-card">
                <h4>{course.title}</h4>
                <p>{course.description}</p>
                <p><strong>Duration:</strong> {course.duration} hrs</p>
                <p><strong>Level:</strong> {course.level}</p>
                <p><strong>Price:</strong> ₹{course.price}</p>
                <button
                  className="enroll-btn"
                  onClick={() => handleEnroll(course.courseId)}
                >
                  <FaPlus /> Enroll
                </button>
              </div>
            ))}
          </div>
        )}
      </div>

      <div className="enrolled-courses-section">
        <h3>Your Enrolled Courses</h3>
        {enrolledCourses.length === 0 ? (
          <p>You haven't enrolled in any courses yet.</p>
        ) : (
          <div className="course-grid">
            {enrolledCourses.map((enrollment) => {
              const course = courses.find(c => c.courseId === enrollment.courseId);
              return (
                <div key={enrollment.enrollmentId} className="course-card enrolled">
                  <h4>{course ? course.title : 'Unknown Course'}</h4>
                  <p>{course ? course.description : 'No description available'}</p>
                  <p><strong>Duration:</strong> {course ? course.duration : 'N/A'} hrs</p>
                  <p><strong>Level:</strong> {course ? course.level : 'N/A'}</p>
                  <p><strong>Status:</strong> {enrollment.status}</p>
                </div>
              );
            })}
          </div>
        )}
      </div>
    </div>
  );
};

export default StudentDashboard;
