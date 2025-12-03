import React from "react";
import { FaEye, FaEdit, FaTrash } from "react-icons/fa";
import "./CourseList.css"; // keep your existing styles

const CourseList = ({ courses, onViewStudents, onEditCourse, onDeleteCourse }) => {

  return (
    <div className="course-list-container">
      <h2>All Courses</h2>
      {courses.length === 0 ? (
        <p style={{ textAlign: "center" }}>No courses added yet.</p>
      ) : (
        <table className="course-table">
          <thead>
            <tr>
              <th>Title</th>
              <th>Description</th>
              <th>Duration</th>
              <th>Level</th>
              <th>Price</th>
              <th>Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {courses.map((course) => (
              <tr key={course.courseId}>
                <td>{course.title}</td>
                <td>{course.description}</td>
                <td>{course.duration} hrs</td>
                <td>{course.level}</td>
                <td>₹{course.price}</td>
                <td>
                  {course.isActive ? (
                    <span className="active-badge">Active</span>
                  ) : (
                    <span className="inactive-badge">Inactive</span>
                  )}
                </td>
                <td>
                  <button className="btn btn-info btn-sm" onClick={() => onViewStudents(course.courseId)} title="View Enrolled Students">
                    <FaEye />
                  </button>
                  <button className="btn btn-warning btn-sm" onClick={() => onEditCourse(course)} title="Edit Course">
                    <FaEdit />
                  </button>
                  <button className="btn btn-danger btn-sm" onClick={() => onDeleteCourse(course.courseId)} title="Delete Course">
                    <FaTrash />
                  </button>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      )}
    </div>
  );
};

export default CourseList;
