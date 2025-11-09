import React, { useState, useEffect } from 'react';
import { adminAPI } from '../services/api';
import './Dashboard.css';

const CompanyDashboard = () => {
  const [applications, setApplications] = useState([]);
  const [advisors, setAdvisors] = useState([]);
  const [deans, setDeans] = useState([]);
  const [activeTab, setActiveTab] = useState('applications');
  const [loading, setLoading] = useState(true);
  const [message, setMessage] = useState('');

  // Form states
  const [showDeanForm, setShowDeanForm] = useState(false);
  const [showAdvisorForm, setShowAdvisorForm] = useState(false);
  const [deanForm, setDeanForm] = useState({
    email: '',
    password: '',
    fullName: '',
    university: '',
    department: ''
  });
  const [advisorForm, setAdvisorForm] = useState({
    email: '',
    password: '',
    fullName: ''
  });

  useEffect(() => {
    fetchData();
  }, []);

  const fetchData = async () => {
    setLoading(true);
    try {
      const [appRes, advRes, deanRes] = await Promise.all([
        adminAPI.getAllApplications(),
        adminAPI.getAdvisors(),
        adminAPI.getDeans()
      ]);

      setApplications(appRes.data.applications);
      setAdvisors(advRes.data.advisors);
      setDeans(deanRes.data.deans);
    } catch (error) {
      console.error('Error fetching data:', error);
    }
    setLoading(false);
  };

  const handleAccept = async (studentId) => {
    try {
      const res = await adminAPI.acceptApplication(studentId);
      if (res.data.success) {
        setMessage('Application accepted successfully!');
        fetchData();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to accept application');
    }
  };

  const handleReject = async (studentId) => {
    try {
      const res = await adminAPI.rejectApplication(studentId);
      if (res.data.success) {
        setMessage('Application rejected');
        fetchData();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to reject application');
    }
  };

  const handleAssignAdvisor = async (studentId, advisorId) => {
    if (!advisorId) {
      alert('Please select an advisor');
      return;
    }

    try {
      const res = await adminAPI.assignAdvisor(studentId, advisorId);
      if (res.data.success) {
        setMessage('Advisor assigned successfully!');
        fetchData();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to assign advisor');
    }
  };

  const handleCreateDean = async (e) => {
    e.preventDefault();
    try {
      const res = await adminAPI.createDean(deanForm);
      if (res.data.success) {
        setMessage('Dean account created successfully!');
        setShowDeanForm(false);
        setDeanForm({ email: '', password: '', fullName: '', university: '', department: '' });
        fetchData();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to create dean');
    }
  };

  const handleCreateAdvisor = async (e) => {
    e.preventDefault();
    try {
      const res = await adminAPI.createAdvisor(advisorForm);
      if (res.data.success) {
        setMessage('Advisor account created successfully!');
        setShowAdvisorForm(false);
        setAdvisorForm({ email: '', password: '', fullName: '' });
        fetchData();
        setTimeout(() => setMessage(''), 3000);
      }
    } catch (error) {
      setMessage(error.response?.data?.message || 'Failed to create advisor');
    }
  };

  if (loading) {
    return <div className="loading">Loading...</div>;
  }

  return (
    <div className="dashboard-content">
      <h2>Company Admin Dashboard</h2>

      {message && <div className="message-box">{message}</div>}

      {/* Tabs */}
      <div className="tabs">
        <button
          className={activeTab === 'applications' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('applications')}
        >
          Applications ({applications.length})
        </button>
        <button
          className={activeTab === 'advisors' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('advisors')}
        >
          Advisors ({advisors.length})
        </button>
        <button
          className={activeTab === 'deans' ? 'tab active' : 'tab'}
          onClick={() => setActiveTab('deans')}
        >
          Deans ({deans.length})
        </button>
      </div>

      {/* Applications Tab */}
      {activeTab === 'applications' && (
        <div className="card">
          <h3>Student Applications</h3>
          {applications.length === 0 ? (
            <p>No applications yet.</p>
          ) : (
            <div className="table-container">
              <table>
                <thead>
                  <tr>
                    <th>Name</th>
                    <th>Email</th>
                    <th>University</th>
                    <th>Department</th>
                    <th>Status</th>
                    <th>Assigned Advisor</th>
                    <th>Actions</th>
                  </tr>
                </thead>
                <tbody>
                  {applications.map((student) => (
                    <tr key={student._id}>
                      <td>{student.fullName}</td>
                      <td>{student.email}</td>
                      <td>{student.university}</td>
                      <td>{student.department}</td>
                      <td>
                        <span className={`status-badge status-${student.applicationStatus}`}>
                          {student.applicationStatus}
                        </span>
                      </td>
                      <td>
                        {student.applicationStatus === 'accepted' ? (
                          student.assignedAdvisor ? (
                            <span>{student.assignedAdvisor.fullName}</span>
                          ) : (
                            <select
                              onChange={(e) =>
                                handleAssignAdvisor(student._id, e.target.value)
                              }
                              className="select-advisor"
                            >
                              <option value="">Select Advisor</option>
                              {advisors.map((advisor) => (
                                <option key={advisor._id} value={advisor._id}>
                                  {advisor.fullName}
                                </option>
                              ))}
                            </select>
                          )
                        ) : (
                          '-'
                        )}
                      </td>
                      <td>
                        {student.applicationStatus === 'pending' && (
                          <>
                            <button
                              onClick={() => handleAccept(student._id)}
                              className="btn-success btn-sm"
                            >
                              Accept
                            </button>
                            <button
                              onClick={() => handleReject(student._id)}
                              className="btn-danger btn-sm"
                            >
                              Reject
                            </button>
                          </>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {/* Advisors Tab */}
      {activeTab === 'advisors' && (
        <div className="card">
          <div className="card-header">
            <h3>Advisors</h3>
            <button
              onClick={() => setShowAdvisorForm(!showAdvisorForm)}
              className="btn-primary"
            >
              {showAdvisorForm ? 'Cancel' : 'Create New Advisor'}
            </button>
          </div>

          {showAdvisorForm && (
            <form onSubmit={handleCreateAdvisor} className="create-form">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={advisorForm.fullName}
                  onChange={(e) =>
                    setAdvisorForm({ ...advisorForm, fullName: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={advisorForm.email}
                  onChange={(e) =>
                    setAdvisorForm({ ...advisorForm, email: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={advisorForm.password}
                  onChange={(e) =>
                    setAdvisorForm({ ...advisorForm, password: e.target.value })
                  }
                  required
                  minLength="6"
                />
              </div>
              <button type="submit" className="btn-primary">
                Create Advisor
              </button>
            </form>
          )}

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>Created Date</th>
                </tr>
              </thead>
              <tbody>
                {advisors.map((advisor) => (
                  <tr key={advisor._id}>
                    <td>{advisor.fullName}</td>
                    <td>{advisor.email}</td>
                    <td>{new Date(advisor.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}

      {/* Deans Tab */}
      {activeTab === 'deans' && (
        <div className="card">
          <div className="card-header">
            <h3>Deans</h3>
            <button
              onClick={() => setShowDeanForm(!showDeanForm)}
              className="btn-primary"
            >
              {showDeanForm ? 'Cancel' : 'Create New Dean'}
            </button>
          </div>

          {showDeanForm && (
            <form onSubmit={handleCreateDean} className="create-form">
              <div className="form-group">
                <label>Full Name</label>
                <input
                  type="text"
                  value={deanForm.fullName}
                  onChange={(e) =>
                    setDeanForm({ ...deanForm, fullName: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={deanForm.email}
                  onChange={(e) =>
                    setDeanForm({ ...deanForm, email: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Password</label>
                <input
                  type="password"
                  value={deanForm.password}
                  onChange={(e) =>
                    setDeanForm({ ...deanForm, password: e.target.value })
                  }
                  required
                  minLength="6"
                />
              </div>
              <div className="form-group">
                <label>University</label>
                <input
                  type="text"
                  value={deanForm.university}
                  onChange={(e) =>
                    setDeanForm({ ...deanForm, university: e.target.value })
                  }
                  required
                />
              </div>
              <div className="form-group">
                <label>Department</label>
                <input
                  type="text"
                  value={deanForm.department}
                  onChange={(e) =>
                    setDeanForm({ ...deanForm, department: e.target.value })
                  }
                  required
                />
              </div>
              <button type="submit" className="btn-primary">
                Create Dean
              </button>
            </form>
          )}

          <div className="table-container">
            <table>
              <thead>
                <tr>
                  <th>Full Name</th>
                  <th>Email</th>
                  <th>University</th>
                  <th>Department</th>
                  <th>Created Date</th>
                </tr>
              </thead>
              <tbody>
                {deans.map((dean) => (
                  <tr key={dean._id}>
                    <td>{dean.fullName}</td>
                    <td>{dean.email}</td>
                    <td>{dean.university}</td>
                    <td>{dean.department}</td>
                    <td>{new Date(dean.createdAt).toLocaleDateString()}</td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </div>
      )}
    </div>
  );
};

export default CompanyDashboard;
