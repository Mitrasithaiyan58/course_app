import React, { useState, useEffect } from "react";
import axios from "axios";
import "./ManageUsers.css";

const ManageUsers = () => {
  const [users, setUsers] = useState([]);
  const [trainers, setTrainers] = useState([]);
  const [editingUser, setEditingUser] = useState(null);
  const [editingTrainer, setEditingTrainer] = useState(null);
  const [userForm, setUserForm] = useState({ username: '', email: '', role: '', isActive: true });
  const [trainerForm, setTrainerForm] = useState({ professionalName: '', email: '', specializations: '', yearsExperience: 0, approvalStatus: 'PENDING' });

  useEffect(() => {
    fetchUsers();
    fetchTrainers();
  }, []);

  const fetchUsers = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/users");
      // Filter out duplicates based on userId
      const uniqueUsers = res.data.filter((user, index, self) =>
        self.findIndex(u => u.userId === user.userId) === index
      );
      setUsers(uniqueUsers || []);
    } catch (err) {
      console.error("Error fetching users:", err);
    }
  };

  const fetchTrainers = async () => {
    try {
      const res = await axios.get("http://localhost:8080/api/trainers");
      // Filter out duplicates based on trainerId
      const uniqueTrainers = res.data.filter((trainer, index, self) =>
        self.findIndex(t => t.trainerId === trainer.trainerId) === index
      );
      setTrainers(uniqueTrainers || []);
    } catch (err) {
      console.error("Error fetching trainers:", err);
    }
  };

  const handleEditUser = (user) => {
    setEditingUser(user.userId);
    setUserForm({ username: user.username, email: user.email, role: user.role, isActive: user.isActive });
  };

  const handleUpdateUser = async () => {
    try {
      await axios.put(`http://localhost:8080/api/users/${editingUser}`, userForm);
      fetchUsers();
      setEditingUser(null);
      alert("User updated successfully!");
    } catch (err) {
      console.error("Error updating user:", err);
      alert("Failed to update user!");
    }
  };

  const handleDeleteUser = async (userId) => {
    if (window.confirm("Are you sure you want to delete this user?")) {
      try {
        await axios.delete(`http://localhost:8080/api/users/${userId}`);
        fetchUsers();
        alert("User deleted successfully!");
      } catch (err) {
        console.error("Error deleting user:", err);
        alert("Failed to delete user!");
      }
    }
  };

  const handleEditTrainer = (trainer) => {
    setEditingTrainer(trainer.trainerId);
    setTrainerForm({
      professionalName: trainer.professionalName,
      email: trainer.email,
      specializations: trainer.specializations,
      yearsExperience: trainer.yearsExperience,
      approvalStatus: trainer.approvalStatus
    });
  };

  const handleUpdateTrainer = async () => {
    try {
      await axios.put(`http://localhost:8080/api/trainers/${editingTrainer}`, trainerForm);
      fetchTrainers();
      setEditingTrainer(null);
      alert("Trainer updated successfully!");
    } catch (err) {
      console.error("Error updating trainer:", err);
      alert("Failed to update trainer!");
    }
  };

  const handleDeleteTrainer = async (trainerId) => {
    if (window.confirm("Are you sure you want to delete this trainer?")) {
      try {
        await axios.delete(`http://localhost:8080/api/trainers/${trainerId}`);
        fetchTrainers();
        alert("Trainer deleted successfully!");
      } catch (err) {
        console.error("Error deleting trainer:", err);
        alert("Failed to delete trainer!");
      }
    }
  };

  return (
    <div className="manage-users">
      <h2>Manage Users</h2>
      <p>Manage all users and trainers in the system.</p>

      {/* Users Section */}
      <div className="section">
        <h3>Users</h3>
        <table className="user-table">
          <thead>
            <tr>
              <th>Username</th>
              <th>Email</th>
              <th>Role</th>
              <th>Active</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {users.map(user => (
              <tr key={user.userId}>
                <td>
                  {editingUser === user.userId ? (
                    <input
                      type="text"
                      value={userForm.username}
                      onChange={(e) => setUserForm({ ...userForm, username: e.target.value })}
                    />
                  ) : (
                    user.username
                  )}
                </td>
                <td>
                  {editingUser === user.userId ? (
                    <input
                      type="email"
                      value={userForm.email}
                      onChange={(e) => setUserForm({ ...userForm, email: e.target.value })}
                    />
                  ) : (
                    user.email
                  )}
                </td>
                <td>
                  {editingUser === user.userId ? (
                    <select
                      value={userForm.role}
                      onChange={(e) => setUserForm({ ...userForm, role: e.target.value })}
                    >
                      <option value="STUDENT">Student</option>
                      <option value="TRAINER">Trainer</option>
                      <option value="ADMIN">Admin</option>
                      <option value="TRAINING_MANAGER">Training Manager</option>
                    </select>
                  ) : (
                    user.role
                  )}
                </td>
                <td>
                  {editingUser === user.userId ? (
                    <input
                      type="checkbox"
                      checked={userForm.isActive}
                      onChange={(e) => setUserForm({ ...userForm, isActive: e.target.checked })}
                    />
                  ) : (
                    user.isActive ? 'Yes' : 'No'
                  )}
                </td>
                <td>
                  {editingUser === user.userId ? (
                    <>
                      <button onClick={handleUpdateUser}>Save</button>
                      <button onClick={() => setEditingUser(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleEditUser(user)}>Edit</button>
                      <button onClick={() => handleDeleteUser(user.userId)}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {/* Trainers Section */}
      <div className="section">
        <h3>Trainers</h3>
        <table className="trainer-table">
          <thead>
            <tr>
              <th>Professional Name</th>
              <th>Email</th>
              <th>Specializations</th>
              <th>Experience (Years)</th>
              <th>Approval Status</th>
              <th>Actions</th>
            </tr>
          </thead>
          <tbody>
            {trainers.map(trainer => (
              <tr key={trainer.trainerId}>
                <td>
                  {editingTrainer === trainer.trainerId ? (
                    <input
                      type="text"
                      value={trainerForm.professionalName}
                      onChange={(e) => setTrainerForm({ ...trainerForm, professionalName: e.target.value })}
                    />
                  ) : (
                    trainer.professionalName
                  )}
                </td>
                <td>
                  {editingTrainer === trainer.trainerId ? (
                    <input
                      type="email"
                      value={trainerForm.email}
                      onChange={(e) => setTrainerForm({ ...trainerForm, email: e.target.value })}
                    />
                  ) : (
                    trainer.email
                  )}
                </td>
                <td>
                  {editingTrainer === trainer.trainerId ? (
                    <input
                      type="text"
                      value={trainerForm.specializations}
                      onChange={(e) => setTrainerForm({ ...trainerForm, specializations: e.target.value })}
                    />
                  ) : (
                    trainer.specializations
                  )}
                </td>
                <td>
                  {editingTrainer === trainer.trainerId ? (
                    <input
                      type="number"
                      value={trainerForm.yearsExperience}
                      onChange={(e) => setTrainerForm({ ...trainerForm, yearsExperience: parseInt(e.target.value) })}
                    />
                  ) : (
                    trainer.yearsExperience
                  )}
                </td>
                <td>
                  {editingTrainer === trainer.trainerId ? (
                    <select
                      value={trainerForm.approvalStatus}
                      onChange={(e) => setTrainerForm({ ...trainerForm, approvalStatus: e.target.value })}
                    >
                      <option value="PENDING">Pending</option>
                      <option value="APPROVED">Approved</option>
                      <option value="REJECTED">Rejected</option>
                    </select>
                  ) : (
                    trainer.approvalStatus
                  )}
                </td>
                <td>
                  {editingTrainer === trainer.trainerId ? (
                    <>
                      <button onClick={handleUpdateTrainer}>Save</button>
                      <button onClick={() => setEditingTrainer(null)}>Cancel</button>
                    </>
                  ) : (
                    <>
                      <button onClick={() => handleEditTrainer(trainer)}>Edit</button>
                      <button onClick={() => handleDeleteTrainer(trainer.trainerId)}>Delete</button>
                    </>
                  )}
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
};

export default ManageUsers;
