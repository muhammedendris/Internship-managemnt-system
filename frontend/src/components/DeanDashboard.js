import React, { useState, useEffect } from 'react';
import { deanAPI } from '../services/api';
import './Dashboard.css';

const DeanDashboard = () => {
  const [pendingStudents, setPendingStudents] = useState([]);
  const [verifiedStudents, setVerifiedStudents] = useState([]);
  const [evaluations, setEvaluations] = useState([]);
  const [activeTab, setActiveTab] = useState('pending');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [pendingRes, verifiedRes, evalRes] = await Promise.all([
        deanAPI.getPendingStudents(),
        deanAPI.getVerifiedStudents(),
        deanAPI.getEvaluations()
      ]);

      setPendingStudents(pendingRes.data.students);
      setVerifiedStudents(verifiedRes.data.students);
      setEvaluations(evalRes.data.evaluations);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  };

  const handleVerify = async (studentId) => {
    try {
      const res = await deanAPI.verifyStudent(studentId);
      if (res.data.success) {
        setMessage('Student verified successfully!');
        fetchData();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to verify student');
    }
  };

  const handleReject = async (studentId) => {
    if (!window.confirm('Are you sure you want to reject this student? Their account will be deleted.')) {
      return;
    }

    try {
      const res = await deanAPI.rejectStudent(studentId);
      if (res.data.success) {
        setMessage('Student rejected successfully');
        fetchData();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to reject student');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard-content">
      <h2>Dean Dashboard</h2>

      {message && <div className="message-box">{message}</div>}

      {/* Tabs */}
      <div className="tabs">
        <button
          className={activeTab === 'pending' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('pending')}
        >
          Pending Students ({pendingStudents.length})
        </button>
        <button
          className={activeTab === 'verified' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('verified')}
        >
          Verified Students ({verifiedStudents.length})
        </button>
        <button
          className={activeTab === 'evaluations' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('evaluations')}
        >
          Evaluations ({evaluations.length})
        </button>
      </div>

      {/* Pending Students Tab */}
      {activeTab === 'pending' && (
        <div className="card">
          <h3>Pending Student Verifications</h3>
          {pendingStudents.length === 0 ? (
            <p>No pending students to verify.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Registered Date</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {pendingStudents.map((student) => (
                    <tr key={student._id}>
                      <td>{student.fullName}</td>
                      <td>{student.email}</td>
                      <td>{student.department}</td>
                      <td>{new Date(student.createdAt).toLocaleDateString()}</td>
                      <td>
                        <button
                          onClick={() => handleVerify(student._id)}
                          className="btn-success btn-sm"
                        >
                          Verify
                        </button>
                        <button
                          onClick={() => handleReject(student._id)}
                          className="btn-danger btn-sm"
                        >
                          Reject
                        </button>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Verified Students Tab */}
      {activeTab === 'verified' && (
        <div className="card">
          <h3>Verified Students</h3>
          {verifiedStudents.length === 0 ? (
            <p>No verified students yet.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Full Name</th>
                    <th>Email</th>
                    <th>Department</th>
                    <th>Application Status</th>
                    <th>Assigned Advisor</th>
                  </tr>
                </thead>
                <tbody>
                  {verifiedStudents.map((student) => (
                    <tr key={student._id}>
                      <td>{student.fullName}</td>
                      <td>{student.email}</td>
                      <td>{student.department}</td>
                      <td>
                        <span className={`status-badge status-${student.applicationStatus}`}>
                          {student.applicationStatus.replace('_', ' ')}
                        </span>
                      </td>
                      <td>
                        {student.assignedAdvisor
                          ? student.assignedAdvisor.fullName
                          : 'Not assigned'}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Evaluations Tab */}
      {activeTab === 'evaluations' && (
        <div className="card">
          <h3>Student Evaluations</h3>
          {evaluations.length === 0 ? (
            <p>No evaluations available yet.</p>
          ) : (
            <div className="evaluations-grid">
              {evaluations.map((evaluation) => (
                <div key={evaluation._id} className="evaluation-card">
                  <h4>{evaluation.student.fullName}</h4>
                  <p>
                    <strong>Email:</strong> {evaluation.student.email}
                  </p>
                  <p>
                    <strong>Department:</strong> {evaluation.student.department}
                  </p>
                  <p>
                    <strong>Advisor:</strong> {evaluation.advisor.fullName}
                  </p>
                  <p>
                    <strong>Grade:</strong> {evaluation.grade}
                  </p>
                  <p>
                    <strong>Overall Performance:</strong> {evaluation.overallPerformance}/100
                  </p>
                  <div className="evaluation-scores">
                    <div>Technical Skills: {evaluation.technicalSkills}/100</div>
                    <div>Communication: {evaluation.communication}/100</div>
                    <div>Teamwork: {evaluation.teamwork}/100</div>
                    <div>Problem Solving: {evaluation.problemSolving}/100</div>
                  </div>
                  <p>
                    <strong>Comments:</strong> {evaluation.comments}
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default DeanDashboard;
