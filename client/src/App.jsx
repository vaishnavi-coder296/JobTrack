import { useState, useEffect } from 'react'
import API from './api'
import './App.css'
console.log("App.jsx loaded")

export default function App() {
  const [activePage, setActivePage] = useState('Dashboard')
  const [showForm, setShowForm] = useState(false)
  const [applications, setApplications] = useState([])
  const [editId, setEditId] = useState(null)

  const [formData, setFormData] = useState({
    company: '',
    role: '',
    location: '',
    date: '',
    status: 'Applied'
  })

  // Fetch applications
  const fetchApplications = async () => {
    try {
      const response = await API.get('/applications')
      setApplications(response.data)
    } catch (error) {
      console.error('Error fetching applications:', error)
    }
  }

  useEffect(() => {
    fetchApplications()
  }, [])

  // Reset form
  const resetForm = () => {
    setFormData({
      company: '',
      role: '',
      location: '',
      date: '',
      status: 'Applied'
    })
    setEditId(null)
    setShowForm(false)
  }

  // Navigation
  const handleNavigation = (page) => {
    setActivePage(page)
    setShowForm(false)
    setEditId(null)
  }

  // Add form
  const openAddForm = () => {
    setActivePage('Add Application')
    setFormData({
      company: '',
      role: '',
      location: '',
      date: '',
      status: 'Applied'
    })
    setEditId(null)
    setShowForm(true)
  }

  // Add or Update
  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      if (editId) {
        await API.put('/applications/' + editId, formData)
        alert('Application updated successfully!')
      } else {
        await API.post('/applications', formData)
        alert('Application added successfully!')
      }

      await fetchApplications()
      setActivePage('My Applications')
      resetForm()

    } catch (error) {
      console.error('Error saving application:', error)
      alert('Something went wrong!')
    }
  }

  // Edit application
  const handleEdit = (app) => {
    setFormData({
      company: app.company,
      role: app.role,
      location: app.location,
      date: app.date
        ? new Date(app.date).toISOString().slice(0, 10)
        : '',
      status: app.status
    })

    setEditId(app._id)
    setActivePage('Add Application')
    setShowForm(true)
  }

  // Delete application
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this application?'
    )

    if (!confirmDelete) return

    try {
      await API.delete('/applications/' + id)
      await fetchApplications()
      alert('Application deleted successfully!')
    } catch (error) {
      console.error('Error deleting application:', error)
      alert('Failed to delete application!')
    }
  }

  return (
    <div className="app">

      {/* Sidebar */}
      <aside className="sidebar">
        <h2 className="logo">JobTrack.</h2>

        <nav>
          <a
            href="#dashboard"
            className={activePage === 'Dashboard' ? 'active' : ''}
            onClick={() => handleNavigation('Dashboard')}
          >
            Dashboard
          </a>

          <a
            href="#applications"
            className={activePage === 'My Applications' ? 'active' : ''}
            onClick={() => handleNavigation('My Applications')}
          >
            My Applications
          </a>

          <a
            href="#add-application"
            className={activePage === 'Add Application' ? 'active' : ''}
            onClick={(e) => {
              e.preventDefault()
              openAddForm()
            }}
          >
            Add Application
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Dashboard */}
        {activePage === 'Dashboard' && (
          <>
            <header className="topbar">
              <div>
                <h1>Dashboard</h1>
                <p>Track your job search journey.</p>
              </div>

              <button className="add-btn" onClick={openAddForm}>
                + Add Application
              </button>
            </header>

            {/* Statistics */}
            <section className="stats">
              <div className="stat-card">
                <h3>Total Applications</h3>
                <h2>{applications.length}</h2>
              </div>

              <div className="stat-card">
                <h3>Interviews</h3>
                <h2>
                  {applications.filter(app => app.status === 'Interview').length}
                </h2>
              </div>

              <div className="stat-card">
                <h3>Selected</h3>
                <h2>
                  {applications.filter(app => app.status === 'Selected').length}
                </h2>
              </div>

              <div className="stat-card">
                <h3>Rejected</h3>
                <h2>
                  {applications.filter(app => app.status === 'Rejected').length}
                </h2>
              </div>
            </section>

            {/* Recent Applications */}
            <section className="applications">
              <h2>Recent Applications</h2>

              {applications.length === 0 ? (
                <div className="empty-state">
                  <h3>No applications yet!</h3>
                  <p>Start tracking your job applications here.</p>

                  <button className="add-btn" onClick={openAddForm}>
                    + Add Your First Application
                  </button>
                </div>
              ) : (
                <div className="application-list">
                  {applications.slice(0, 3).map(app => (
                    <div key={app._id} className="application-card">
                      <h3>{app.company}</h3>
                      <p>{app.role}</p>
                      <p>{app.location}</p>
                      <p>Status: {app.status}</p>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* My Applications */}
        {activePage === 'My Applications' && (
          <>
            <header className="topbar">
              <div>
                <h1>My Applications</h1>
                <p>Manage and track all your job applications.</p>
              </div>

              <button className="add-btn" onClick={openAddForm}>
                + Add Application
              </button>
            </header>

            <section className="applications">
              {applications.length === 0 ? (
                <div className="empty-state">
                  <h3>No applications yet!</h3>
                  <p>Your job applications will appear here.</p>

                  <button className="add-btn" onClick={openAddForm}>
                    + Add Your First Application
                  </button>
                </div>
              ) : (
                <div className="application-list">
                  {applications.map(app => (
                    <div key={app._id} className="application-card">
                      <h3>{app.company}</h3>
                      <p>Role: {app.role}</p>
                      <p>Location: {app.location}</p>
                      <p>
                        Date: {app.date
                          ? new Date(app.date).toLocaleDateString()
                          : 'Not specified'}
                      </p>
                      <p>Status: {app.status}</p>

                      <button
                        className="add-btn"
                        onClick={() => handleEdit(app)}
                      >
                        Edit
                      </button>

                      <button
                        className="cancel-btn"
                        onClick={() => handleDelete(app._id)}
                      >
                        Delete
                      </button>
                    </div>
                  ))}
                </div>
              )}
            </section>
          </>
        )}

        {/* Add / Edit Application */}
        {activePage === 'Add Application' && showForm && (
          <>
            <header className="topbar">
              <div>
                <h1>{editId ? 'Edit Application' : 'Add Application'}</h1>
                <p>
                  {editId
                    ? 'Update your application details.'
                    : 'Enter the details of your job application.'}
                </p>
              </div>
            </header>

            <div className="form-container">
              <h2>{editId ? 'Edit Application' : 'New Application'}</h2>

              <form onSubmit={handleSubmit}>
                <input
                  type="text"
                  placeholder="Company Name"
                  value={formData.company}
                  onChange={e =>
                    setFormData({ ...formData, company: e.target.value })
                  }
                  required
                />

                <input
                  type="text"
                  placeholder="Job Role"
                  value={formData.role}
                  onChange={e =>
                    setFormData({ ...formData, role: e.target.value })
                  }
                  required
                />

                <input
                  type="text"
                  placeholder="Job Location"
                  value={formData.location}
                  onChange={e =>
                    setFormData({ ...formData, location: e.target.value })
                  }
                  required
                />

                <input
                  type="date"
                  value={formData.date}
                  onChange={e =>
                    setFormData({ ...formData, date: e.target.value })
                  }
                />

                <select
                  value={formData.status}
                  onChange={e =>
                    setFormData({ ...formData, status: e.target.value })
                  }
                >
                  <option value="Applied">Applied</option>
                  <option value="Interview">Interview</option>
                  <option value="Selected">Selected</option>
                  <option value="Rejected">Rejected</option>
                </select>

                <div className="form-buttons">
                  <button type="submit" className="add-btn">
                    {editId ? 'Update Application' : 'Save Application'}
                  </button>

                  <button
                    type="button"
                    className="cancel-btn"
                    onClick={() => {
                      resetForm()
                      setActivePage('Dashboard')
                    }}
                  >
                    Cancel
                  </button>
                </div>
              </form>
            </div>
          </>
        )}

      </main>
    </div>
  )
 }