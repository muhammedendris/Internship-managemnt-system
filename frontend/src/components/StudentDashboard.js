import React, { useState, useEffect } from 'react';
import { useAuth } from '../context/AuthContext';
import { studentAPI, fileAPI } from '../services/api';
import Chat from './Chat';
import FileUpload from './FileUpload';
import './Dashboard.css';

const StudentDashboard = () => {
  const { user, updateUser } = useAuth();
  const [status, setStatus] = useState(null);
  const [evaluation, setEvaluation] = useState(null);
  const [files, setFiles] = useState([]);
  const [loading, setLoading] = useState(true);
  const [applyLoading, setApplyLoading] = useState(false);
  const [message, setMessage] = useState('');

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      // Fetch status
      const statusRes = await studentAPI.getStatus();
      setStatus(statusRes.data.student);

      // Update user in context if needed
      if (statusRes.data.student.assignedAdvisor) {
        updateUser({
          ...user,
          assignedAdvisor: statusRes.data.student.assignedAdvisor
        });
      }

      // Fetch files if student has advisor
      if (statusRes.data.student.assignedAdvisor) {
        const filesRes = await fileAPI.getMyFiles();
        setFiles(filesRes.data.files);

        // Try to fetch evaluation
        try {
          const evalRes = await studentAPI.getEvaluation();
          setEvaluation(evalRes.data.evaluation);
        } catch (err) {
          // No evaluation yet
        }
      }
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  };

  const handleApply = async () => {
    setApplyLoading(true);
    setMessage('');

    try {
      const res = await studentAPI.apply();
      if (res.data.success) {
        setMessage('Application submitted successfully!');
        fetchData();
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to submit application');
    }

    setApplyLoading(false);
  };

  const handleFileUpload = () => {
    fetchData(); // Refresh files list
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard-content">
      <h2>Student Dashboard</h2>

      {message && <div className="message-box">{message}</div>}

      {/* Verification Status */}
      <div className="card">
        <h3>Verification Status</h3>
        {!user.isVerified ? (
          <div className="status-pending">
            <p>Your account is pending verification from your Dean.</p>
            <p>You will be able to apply for internship once verified.</p>
          </div>
        ) : (
          <div className="status-verified">
            <p>Your account has been verified by your Dean.</p>
          </div>
        )}
      </div>

      {/* Application Section */}
      {user.isVerified && (
        <div className="card">
          <h3>Application Status</h3>
          {status?.applicationStatus === 'not_applied' && (
            <div>
              <p>You can now apply for the internship program.</p>
              <button
                onClick={handleApply}
                className="btn-primary"
                disabled={applyLoading}
              >
                {applyLoading ? 'Submitting...' : 'Apply for Internship'}
              </button>
            </div>
          )}
          {status?.applicationStatus === 'pending' && (
            <div className="status-pending">
              <p>Your application is pending review by the company admin.</p>
            </div>
          )}
          {status?.applicationStatus === 'accepted' && !status?.assignedAdvisor && (
            <div className="status-accepted">
              <p>Your application has been accepted!</p>
              <p>Waiting for advisor assignment...</p>
            </div>
          )}
          {status?.applicationStatus === 'accepted' && status?.assignedAdvisor && (
            <div className="status-accepted">
              <p>Your application has been accepted!</p>
              <p>
                <strong>Assigned Advisor:</strong> {status.assignedAdvisor.fullName}
              </p>
              <p>
                <strong>Email:</strong> {status.assignedAdvisor.email}
              </p>
            </div>
          )}
          {status?.applicationStatus === 'rejected' && (
            <div className="status-rejected">
              <p>Your application has been rejected.</p>
            </div>
          )}
        </div>
      )}

      {/* Advisor Section - Only show if student has an advisor */}
      {status?.assignedAdvisor && (
        <>
          {/* File Upload Section */}
          <div className="card">
            <h3>Upload Files</h3>
            <FileUpload onUploadSuccess={handleFileUpload} />

            <h4>My Uploaded Files</h4>
            {files.length === 0 ? (
              <p>No files uploaded yet.</p>
            ) : (
              <div className="files-list">
                {files.map((file) => (
                  <div key={file._id} className="file-item">
                    <span>{file.originalName}</span>
                    <span className="file-size">
                      {(file.fileSize / 1024).toFixed(2)} KB
                    </span>
                    <span className="file-date">
                      {new Date(file.uploadedAt).toLocaleDateString()}
                    </span>
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Chat Section */}
          <div className="card">
            <h3>Chat with Advisor</h3>
            <Chat receiverId={status.assignedAdvisor._id} />
          </div>

          {/* Evaluation Section */}
          {evaluation && (
            <div className="card">
              <h3>Final Evaluation</h3>
              <div className="evaluation-details">
                <div className="eval-row">
                  <strong>Grade:</strong> {evaluation.grade}
                </div>
                <div className="eval-row">
                  <strong>Technical Skills:</strong> {evaluation.technicalSkills}/100
                </div>
                <div className="eval-row">
                  <strong>Communication:</strong> {evaluation.communication}/100
                </div>
                <div className="eval-row">
                  <strong>Teamwork:</strong> {evaluation.teamwork}/100
                </div>
                <div className="eval-row">
                  <strong>Problem Solving:</strong> {evaluation.problemSolving}/100
                </div>
                <div className="eval-row">
                  <strong>Overall Performance:</strong> {evaluation.overallPerformance}/100
                </div>
                <div className="eval-row">
                  <strong>Comments:</strong>
                  <p>{evaluation.comments}</p>
                </div>
              </div>
            </div>
          )}
        </>
      )}
    </div>
  );
};

export default StudentDashboard;
