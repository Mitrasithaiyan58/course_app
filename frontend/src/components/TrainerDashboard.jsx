import React, { useState, useEffect } from "react";
import { FaBook, FaCheckCircle, FaPlus } from "react-icons/fa";
import axios from "axios";
import CourseForm from "./CourseForm";
import CourseList from "./CourseList";
import "./TrainerDashboard.css";

const TrainerDashboard = () => {
  const [courses, setCourses] = useState([]);
  const [showCreateForm, setShowCreateForm] = useState(false);
  const [enrolledStudents, setEnrolledStudents] = useState({});
  const [selectedCourse, setSelectedCourse] = useState(null);
  const [editingCourse, setEditingCourse] = useState(null);

  const handleEditCourse = (course) => {
    setEditingCourse(course);
    setShowCreateForm(true);
  };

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

  const handleAddCourse = async (form, existingCourse) => {
  try {
    if (existingCourse) {
      // EDIT MODE
      await axios.put(`http://localhost:8080/api/courses/${existingCourse.courseId}`, form);
      alert("Course updated successfully!");
    } else {
      // ADD MODE
      await axios.post("http://localhost:8080/api/courses", form);
      alert("Course added successfully!");
    }

    fetchCourses();
    setShowCreateForm(false);
    setEditingCourse(null);

  } catch (err) {
    console.error("Error saving course:", err);
    alert(err.response?.data?.message || "Failed to save course!");
  }
};


  const fetchEnrolledStudents = async (courseId) => {
    try {
      const res = await axios.get(`http://localhost:8080/api/enrollments/course/${courseId}`);
      const enrollments = res.data || [];
      // Fetch user details for each student
      const studentsWithDetails = await Promise.all(
        enrollments.map(async (enrollment) => {
          try {
            const userRes = await axios.get(`http://localhost:8080/api/users/${enrollment.studentId}`);
            return {
              ...enrollment,
              studentName: userRes.data.username,
              studentEmail: userRes.data.email
            };
          } catch (err) {
            console.error("Error fetching user details:", err);
            return {
              ...enrollment,
              studentName: "Unknown",
              studentEmail: "Unknown"
            };
          }
        })
      );
      setEnrolledStudents(prev => ({ ...prev, [courseId]: studentsWithDetails }));
      setSelectedCourse(courseId);
    } catch (err) {
      console.error("Error fetching enrolled students:", err);
      alert("Failed to fetch enrolled students.");
    }
  };

  const handleDeleteCourse = async (courseId) => {
    if (window.confirm("Are you sure you want to delete this course?")) {
      try {
        await axios.delete(`http://localhost:8080/api/courses/${courseId}`);
        fetchCourses();
        alert("Course deleted successfully!");
      } catch (err) {
        console.error("Error deleting course:", err);
        alert(err.response?.data?.message || "Failed to delete course!");
      }
    }
  };

  const totalCourses = courses.length;
  const activeCourses = courses.filter((c) => c.isActive === true || c.active === true).length;

  return (
    <div className="home">
      <h2>Welcome to Your Trainer Dashboard!</h2>
      <p>Manage your courses and track performance.</p>

      <div className="home-stats">
        <div className="stat-card">
          <div className="stat-icon"><FaBook size={30} color="#3f51b5" /></div>
          <h3>Total Courses</h3>
          <p>{totalCourses}</p>
        </div>
        <div className="stat-card">
          <div className="stat-icon"><FaCheckCircle size={30} color="#4caf50" /></div>
          <h3>Active Courses</h3>
          <p>{activeCourses}</p>
        </div>
      </div>

      <div className="dashboard-actions">
        <button className="btn btn-primary" onClick={() => {
          if (showCreateForm) {
            setShowCreateForm(false);
            setEditingCourse(null);
          } else {
            setShowCreateForm(true);
          }
        }}>
          <FaPlus /> {showCreateForm ? "Cancel" : "Create Course"}
        </button>
      </div>

      {showCreateForm && <CourseForm onAddCourse={handleAddCourse} course={editingCourse} />}

      <CourseList
        courses={courses}
        onViewStudents={fetchEnrolledStudents}
        onEditCourse={handleEditCourse}
        onDeleteCourse={handleDeleteCourse}
      />

      {selectedCourse && enrolledStudents[selectedCourse] && (
        <div className="enrolled-students">
          <h3>Enrolled Students for Course ID: {selectedCourse}</h3>
          {enrolledStudents[selectedCourse].length === 0 ? (
            <p>No students enrolled yet.</p>
          ) : (
            <ul>
              {enrolledStudents[selectedCourse].map((enrollment) => (
                <li key={enrollment.enrollmentId}>
                  Student ID: {enrollment.studentId} - Status: {enrollment.status} - Enrolled: {new Date(enrollment.enrollmentDate).toLocaleDateString()}
                </li>
              ))}
            </ul>
          )}
        </div>
      )}
    </div>
  );
};

export default TrainerDashboard;
