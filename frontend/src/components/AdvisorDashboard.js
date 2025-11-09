import React, { useState, useEffect } from 'react';
import { advisorAPI, fileAPI } from '../services/api';
import Chat from './Chat';
import './Dashboard.css';

const AdvisorDashboard = () => {
  const [students, setStudents] = useState([]);
  const [selectedStudent, setSelectedStudent] = useState(null);
  const [studentFiles, setStudentFiles] = useState([]);
  const [evaluation, setEvaluation] = useState(null);
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  const [evalForm, setEvalForm] = useState({
    grade: '',
    technicalSkills: '',
    communication: '',
    teamwork: '',
    problemSolving: '',
    overallPerformance: '',
    comments: ''
  });

  useEffect(() => {
    fetchStudents();
  }, []);

  useEffect(() => {
    if (selectedStudent) {
      fetchStudentData(selectedStudent._id);
    }
  }, [selectedStudent]);

  const fetchStudents = async () => {
    setLoading(true);
    try {
      const res = await advisorAPI.getStudents();
      setStudents(res.data.students);
      if (res.data.students.length > 0 && !selectedStudent) {
        setSelectedStudent(res.data.students[0]);
      }
    } catch (error) {
      console.error('Error fetching students:', error);
    }
    setLoading(false);
  };

  const fetchStudentData = async (studentId) => {
    try {
      // Fetch files
      const filesRes = await fileAPI.getStudentFiles(studentId);
      setStudentFiles(filesRes.data.files);

      // Try to fetch existing evaluation
      try {
        const evalRes = await advisorAPI.getEvaluation(studentId);
        setEvaluation(evalRes.data.evaluation);
        // Pre-fill form with existing evaluation
        setEvalForm({
          grade: evalRes.data.evaluation.grade,
          technicalSkills: evalRes.data.evaluation.technicalSkills,
          communication: evalRes.data.evaluation.communication,
          teamwork: evalRes.data.evaluation.teamwork,
          problemSolving: evalRes.data.evaluation.problemSolving,
          overallPerformance: evalRes.data.evaluation.overallPerformance,
          comments: evalRes.data.evaluation.comments
        });
      } catch (err) {
        // No evaluation yet
        setEvaluation(null);
        setEvalForm({
          grade: '',
          technicalSkills: '',
          communication: '',
          teamwork: '',
          problemSolving: '',
          overallPerformance: '',
          comments: ''
        });
      }
    } catch (error) {
      console.error('Error fetching student data:', error);
    }
  };

  const handleEvaluationSubmit = async (e) => {
    e.preventDefault();
    setMessage('');

    try {
      const res = await advisorAPI.evaluateStudent(selectedStudent._id, evalForm);
      if (res.data.success) {
        setMessage('Evaluation submitted successfully!');
        setEvaluation(res.data.evaluation);
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to submit evaluation');
    }
  };

  const handleDownloadFile = async (fileId, fileName) => {
    try {
      const res = await fileAPI.downloadFile(fileId);
      const url = window.URL.createObjectURL(new Blob([res.data]));
      const link = document.createElement('a');
      link.href = url;
      link.setAttribute('download', fileName);
      document.body.appendChild(link);
      link.click();
      link.remove();
    } catch (error) {
      alert('Failed to download file');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  if (students.length === 0) {
    return (
      <div className="dashboard-content">
        <h2>Advisor Dashboard</h2>
        <p>No students assigned to you yet.</p>
      </div>
    );
  }

  return (
    <div className="dashboard-content">
      <h2>Advisor Dashboard</h2>

      {message && <div className="message-box">{message}</div>}

      {/* Student Selection */}
      <div className="card">
        <h3>My Students ({students.length})</h3>
        <div className="students-list">
          {students.map((student) => (
            <button
              key={student._id}
              className={
                selectedStudent?._id === student._id
                  ? 'student-btn active'
                  : 'student-btn'
              }
              onClick={() => setSelectedStudent(student)}
            >
              {student.fullName}
              <br />
              <small>
                {student.university} - {student.department}
              </small>
            </button>
          ))}
        </div>
      </div>

      {/* Selected Student Details */}
      {selectedStudent && (
        <>
          {/* Student Info */}
          <div className="card">
            <h3>Student Information</h3>
            <div className="student-info">
              <p>
                <strong>Name:</strong> {selectedStudent.fullName}
              </p>
              <p>
                <strong>Email:</strong> {selectedStudent.email}
              </p>
              <p>
                <strong>University:</strong> {selectedStudent.university}
              </p>
              <p>
                <strong>Department:</strong> {selectedStudent.department}
              </p>
            </div>
          </div>

          {/* Files */}
          <div className="card">
            <h3>Student Files</h3>
            {studentFiles.length === 0 ? (
              <p>No files uploaded yet.</p>
            ) : (
              <div className="table-container">
                <table>
                  <thead>
                    <tr>
                      <th>File Name</th>
                      <th>Size</th>
                      <th>Upload Date</th>
                      <th>Action</th>
                    </tr>
                  </thead>
                  <tbody>
                    {studentFiles.map((file) => (
                      <tr key={file._id}>
                        <td>{file.originalName}</td>
                        <td>{(file.fileSize / 1024).toFixed(2)} KB</td>
                        <td>{new Date(file.uploadedAt).toLocaleDateString()}</td>
                        <td>
                          <button
                            onClick={() =>
                              handleDownloadFile(file._id, file.originalName)
                            }
                            className="btn-primary btn-sm"
                          >
                            Download
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {/* Chat */}
          <div className="card">
            <h3>Chat with {selectedStudent.fullName}</h3>
            <Chat receiverId={selectedStudent._id} />
          </div>

          {/* Evaluation Form */}
          <div className="card">
            <h3>Student Evaluation</h3>
            <form onSubmit={handleEvaluationSubmit} className="evaluation-form">
              <div className="form-group">
                <label>Grade (A, B, C, etc.)</label>
                <input
                  type="text"
                  value={evalForm.grade}
                  onChange={(e) =>
                    setEvalForm({ ...evalForm, grade: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Technical Skills (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={evalForm.technicalSkills}
                    onChange={(e) =>
                      setEvalForm({ ...evalForm, technicalSkills: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Communication (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={evalForm.communication}
                    onChange={(e) =>
                      setEvalForm({ ...evalForm, communication: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-row">
                <div className="form-group">
                  <label>Teamwork (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={evalForm.teamwork}
                    onChange={(e) =>
                      setEvalForm({ ...evalForm, teamwork: e.target.value })
                    }
                    required
                  />
                </div>

                <div className="form-group">
                  <label>Problem Solving (0-100)</label>
                  <input
                    type="number"
                    min="0"
                    max="100"
                    value={evalForm.problemSolving}
                    onChange={(e) =>
                      setEvalForm({ ...evalForm, problemSolving: e.target.value })
                    }
                    required
                  />
                </div>
              </div>

              <div className="form-group">
                <label>Overall Performance (0-100)</label>
                <input
                  type="number"
                  min="0"
                  max="100"
                  value={evalForm.overallPerformance}
                  onChange={(e) =>
                    setEvalForm({ ...evalForm, overallPerformance: e.target.value })
                  }
                  required
                />
              </div>

              <div className="form-group">
                <label>Comments</label>
                <textarea
                  rows="4"
                  value={evalForm.comments}
                  onChange={(e) =>
                    setEvalForm({ ...evalForm, comments: e.target.value })
                  }
                  required
                  placeholder="Provide detailed feedback about the student's performance"
                />
              </div>

              <button type="submit" className="btn-primary">
                {evaluation ? 'Update Evaluation' : 'Submit Evaluation'}
              </button>
            </form>
          </div>
        </>
      )}
    </div>
  );
};

export default AdvisorDashboard;
