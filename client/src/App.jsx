import { useState, useEffect } from 'react'
import API from './api'
import './App.css'

function App() {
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

  // Add or Update application
  const handleSubmit = async (e) => {
    e.preventDefault()

    try {
      if (editId) {
        await API.put(`/applications/${editId}`, formData)
        alert('Application updated successfully!')
      } else {
        await API.post('/applications', formData)
        alert('Application added successfully!')
      }

      await fetchApplications()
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
      date: app.date ? new Date(app.date).toISOString().slice(0, 10) : '',
      status: app.status
    })

    setEditId(app._id)
    setShowForm(true)
  }

  // Delete application
  const handleDelete = async (id) => {
    const confirmDelete = window.confirm(
      'Are you sure you want to delete this application?'
    )

    if (!confirmDelete) return

    try {
      await API.delete(`/applications/${id}`)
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
          <a href="#" className="active">Dashboard</a>
          <a href="#applications">My Applications</a>
          <a href="#" onClick={() => {
            setEditId(null)
            setShowForm(true)
          }}>
            Add Application
          </a>
        </nav>
      </aside>

      {/* Main Content */}
      <main className="main-content">

        {/* Header */}
        <header className="topbar">
          <div>
            <h1>Dashboard</h1>
            <p>Track your job search journey.</p>
          </div>

          <button
            className="add-btn"
            onClick={() => {
              setEditId(null)
              setFormData({
                company: '',
                role: '',
                location: '',
                date: '',
                status: 'Applied'
              })
              setShowForm(true)
            }}
          >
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
            <h2>{applications.filter(app => app.status === 'Interview').length}</h2>
          </div>

          <div className="stat-card">
            <h3>Selected</h3>
            <h2>{applications.filter(app => app.status === 'Selected').length}</h2>
          </div>

          <div className="stat-card">
            <h3>Rejected</h3>
            <h2>{applications.filter(app => app.status === 'Rejected').length}</h2>
          </div>

        </section>

        {/* Add / Edit Form */}
        {showForm && (
          <div className="form-container">

            <h2>{editId ? 'Edit Application' : 'Add New Application'}</h2>

            <form onSubmit={handleSubmit}>

              <input
                type="text"
                placeholder="Company Name"
                value={formData.company}
                onChange={(e) =>
                  setFormData({ ...formData, company: e.target.value })
                }
                required
              />

              <input
                type="text"
                placeholder="Job Role"
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
                required
              />

              <input
                type="text"
                placeholder="Job Location"
                value={formData.location}
                onChange={(e) =>
                  setFormData({ ...formData, location: e.target.value })
                }
                required
              />

              <input
                type="date"
                value={formData.date}
                onChange={(e) =>
                  setFormData({ ...formData, date: e.target.value })
                }
              />

              <select
                value={formData.status}
                onChange={(e) =>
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
                  onClick={resetForm}
                  className="cancel-btn"
                >
                  Cancel
                </button>

              </div>
            </form>
          </div>
        )}

        {/* Applications */}
        <section className="applications" id="applications">

          <h2>Recent Applications</h2>

          {applications.length === 0 ? (

            <div className="empty-state">
              <h3>No applications yet!</h3>
              <p>Start tracking your job applications here.</p>

              <button
                className="add-btn"
                onClick={() => setShowForm(true)}
              >
                + Add Your First Application
              </button>
            </div>

          ) : (

            <div className="application-list">

              {applications.map((app) => (

                <div key={app._id} className="application-card">

                  <h3>{app.company}</h3>
                  <p>{app.role}</p>
                  <p>{app.location}</p>

                  <p>
                    {app.date
                      ? new Date(app.date).toLocaleDateString()
                      : 'Date not specified'}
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

      </main>
    </div>
  )
}

export default App