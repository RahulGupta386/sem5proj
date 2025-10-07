import { useState, useEffect, useContext } from 'react';
import { AuthContext } from '../context/AuthContext';
import { useNavigate } from 'react-router-dom';
import { getReports, getUserById, updateReport, deleteReport } from '../lib/storage';
import { MAHARASHTRA_CITIES } from '../lib/cities';
import './admindashboard.css';

export default function AdminDashboard() {
  const { user } = useContext(AuthContext);
  const navigate = useNavigate();
  const [reports, setReports] = useState([]);
  const [stats, setStats] = useState({});
  const [loading, setLoading] = useState(true);
  const [activeTable, setActiveTable] = useState('unverified'); // 'unverified' or 'verified'

  const normalizeStatus = (s) => {
    if (!s) return 'pending';
    if (s === 'in-progress') return 'progress';
    return s;
  }

  useEffect(() => {
    if (!user?.isAdmin) navigate('/');
    fetchReports();
    fetchStats();

    const onStorage = (e) => {
      if (e.key === 'envreport_reports') {
        fetchReports();
        fetchStats();
      }
    }
    const onFocus = () => {
      fetchReports();
      fetchStats();
    }
    window.addEventListener('storage', onStorage);
    window.addEventListener('reports-updated', onFocus);
    window.addEventListener('focus', onFocus);
    return () => {
      window.removeEventListener('storage', onStorage);
      window.removeEventListener('reports-updated', onFocus);
      window.removeEventListener('focus', onFocus);
    }
  }, [user]);

  const fetchStats = () => {
    const allRaw = getReports();
    const all = allRaw.map(r => ({ ...r, status: normalizeStatus(r.status) }));
    // Optional: migrate legacy statuses in storage
    allRaw.forEach(r => {
      const norm = normalizeStatus(r.status);
      if (norm !== r.status) updateReport(r.id, { status: norm });
    })
    const pending = all.filter((r) => r.status === 'pending').length;
    const verified = all.filter((r) => ['approved', 'progress', 'resolved'].includes(r.status)).length;
    const rejected = all.filter((r) => r.status === 'rejected').length;
    const users = new Set(all.map((r) => r.authorId));
    setStats({
      // Exclude rejected from total to reflect Pending + Verified
      totalReports: pending + verified,
      verifiedReports: verified,
      rejectedReports: rejected,
      totalUsers: users.size
    });
  };

  const fetchReports = () => {
    setLoading(true);
    const allRaw = getReports();
    const all = allRaw.map(r => ({ ...r, status: normalizeStatus(r.status) }))
    // Optional: migrate legacy statuses in storage
    allRaw.forEach(r => {
      const norm = normalizeStatus(r.status);
      if (norm !== r.status) updateReport(r.id, { status: norm });
    })
    setReports(all.map((r) => ({ ...r, author: getUserById(r.authorId) })));
    setLoading(false);
  };

  const updateStatus = (id, status) => {
    updateReport(id, { status });
    fetchReports();
    fetchStats();
  };

  if (!user?.isAdmin) return <div>Access denied.</div>;

  // Filter reports based on status
  const unverifiedReports = reports.filter((r) => (r.status || 'pending') === 'pending');
  const verifiedReports = reports.filter((r) => ['approved', 'progress', 'resolved'].includes(r.status));

  return (
    <div className="admindashboard">
      <h1>Admin Dashboard</h1>
      
      <div className="dashboard">
        <div className="dashboard-item">
          <i className="fas fa-file-alt" style={{color: '#6c63ff'}}></i>
          <p>Total Reports</p>
          <h2>{stats.totalReports || 0}</h2>
        </div>
    
        <div className="dashboard-item">
          <i className="fas fa-clock" style={{color: 'orange'}}></i>
          <p>Pending Verification</p>
          <h2>{unverifiedReports.length}</h2>
        </div>
    
        <div className="dashboard-item">
          <i className="fas fa-check-circle" style={{color: 'green'}}></i>
          <p>Verified Reports</p>
          <h2>{verifiedReports.length}</h2>
        </div>
    
        <div className="dashboard-item">
          <i className="fas fa-users" style={{color: 'purple'}}></i>
          <p>Total Users</p>
          <h2>{stats.totalUsers || 0}</h2>
        </div>
      </div>

      {/* Table Toggle Buttons */}
      <div className="table-toggle">
        <button 
          className={`toggle-btn ${activeTable === 'unverified' ? 'active' : ''}`}
          onClick={() => setActiveTable('unverified')}
        >
          <i className="fas fa-clock"></i> Pending Verification ({unverifiedReports.length})
        </button>
        <button 
          className={`toggle-btn ${activeTable === 'verified' ? 'active' : ''}`}
          onClick={() => setActiveTable('verified')}
        >
          <i className="fas fa-check-circle"></i> Verified Reports ({verifiedReports.length})
        </button>
      </div>

      {/* Unverified Reports Table */}
      {activeTable === 'unverified' && (
        <div>
          <h2>Pending Verification</h2>
          {loading ? (
            <div style={{textAlign: 'center', padding: '20px'}}>Loading reports...</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Report Title</th>
                  <th>Description</th>
                  <th>Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {unverifiedReports.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{textAlign: 'center', padding: '20px'}}>
                      No pending reports for verification
                    </td>
                  </tr>
                ) : (
                  unverifiedReports.map((report) => (
                    <tr key={report.id}>
                      <td>{report.id}</td>
                      <td>{report.author?.name || 'Unknown'}</td>
                      <td>{report.title || 'Untitled'}</td>
                      <td>{report.description || 'No description'}</td>
                      <td>
                        <span className="status-pending">Pending</span>
                      </td>
                      <td>
                        <button className="btn-view" onClick={() => navigate(`/reports/${report.id}`)}>
                          <i className="fas fa-eye"></i> View
                        </button>
                        <button 
                          className="btn-approve" 
                          onClick={() => updateStatus(report.id, 'approved')}
                        >
                          <i className="fas fa-check"></i> Approve
                        </button>
                        <button 
                          className="btn-reject" 
                          onClick={() => updateStatus(report.id, 'rejected')}
                        >
                          <i className="fas fa-times"></i> Reject
                        </button>
                      </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      )}

      {/* Verified Reports Table */}
      {activeTable === 'verified' && (
        <div>
          <h2>Verified Reports</h2>
          {loading ? (
            <div style={{textAlign: 'center', padding: '20px'}}>Loading reports...</div>
          ) : (
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>User</th>
                  <th>Report Title</th>
                  <th>Description</th>
                  <th>Current Status</th>
                  <th>Actions</th>
                </tr>
              </thead>
              <tbody>
                {verifiedReports.length === 0 ? (
                  <tr>
                    <td colSpan="6" style={{textAlign: 'center', padding: '20px'}}>
                      No verified reports found
                    </td>
                  </tr>
                ) : (
                  verifiedReports.map((report) => (
                    <tr key={report.id}>
                      <td>{report.id}</td>
                      <td>{report.author?.name || 'Unknown'}</td>
                      <td>{report.title || 'Untitled'}</td>
                      <td>{report.description || 'No description'}</td>
                      <td>
                        <span className={`status-${report.status}`}>
                          {report.status === 'approved' && 'Approved'}
                          {report.status === 'progress' && 'In Progress'}
                          {report.status === 'resolved' && 'Resolved'}
                        </span>
                      </td>
                                          <td>
                      <button className="btn-view" onClick={() => navigate(`/reports/${report.id}`)}>
                        <i className="fas fa-eye"></i> View
                      </button>
                      
                      <select
                        value={report.status}
                        onChange={(e) => updateStatus(report.id, e.target.value)}
                        className="status-select"
                      >
                        <option value="approved">Approved</option>
                        <option value="progress">In Progress</option>
                        <option value="resolved">Resolved</option>
                      </select>
                      
                      <button 
                        className="btn-remove" 
                        onClick={() => {
                          if (window.confirm('Are you sure you want to remove this report? This action cannot be undone.')) {
                            deleteReport(report.id);
                            fetchReports();
                            fetchStats();
                          }
                        }}
                      >
                        <i className="fas fa-trash"></i> Remove
                      </button>
                    </td>
                    </tr>
                  ))
                )}
              </tbody>
            </table>
          )}
        </div>
      )}
    </div>
  );
}
