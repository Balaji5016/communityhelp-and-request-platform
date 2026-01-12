import React, { useState, useEffect } from 'react';

const CATEGORIES = ["Education", "Tech", "Emergency", "General Help"];
const API_URL = 'http://127.0.0.1:5000/api/requests';

function App() {
  const [requests, setRequests] = useState([]);
  const [view, setView] = useState("user");
  const [filter, setFilter] = useState("All");
  
  // Form State
  const [title, setTitle] = useState("");
  const [category, setCategory] = useState("General Help");
  const [desc, setDesc] = useState("");

  // --- 1. Load Data from MySQL on Startup ---
  useEffect(() => {
    fetchRequests();
  }, []);

  const fetchRequests = async () => {
    try {
      const response = await fetch(API_URL);
      if (response.ok) {
        const data = await response.json();
        setRequests(data);
      }
    } catch (error) {
      console.error("Fetch error:", error);
    }
  };

  // --- 2. Handle Posting to MySQL ---
  const handlePost = async () => {
    if (!title || !desc) return alert("Please fill in all fields");

    const newRequest = {
      title: title,
      description: desc,
      category: category
    };

    try {
      const response = await fetch(API_URL, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(newRequest),
      });

      if (response.ok) {
        alert("Success! Request saved to MySQL.");
        setTitle(""); 
        setDesc("");
        fetchRequests(); // Refresh the list from the database
      } else {
        const errorData = await response.json();
        alert("Error: " + errorData.error);
      }
    } catch (error) {
      alert("Backend server is not running or CORS is not enabled.");
    }
  };

  // --- 3. Update Status in Database ---
  const updateStatus = async (id, newStatus) => {
    try {
      // Note: This requires a PUT route in your Flask routes.py
      const response = await fetch(`${API_URL}/${id}`, {
        method: 'PUT',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: newStatus }),
      });

      if (response.ok) {
        fetchRequests(); // Refresh data
      }
    } catch (error) {
      console.error("Update error:", error);
    }
  };

  // --- 4. Delete from Database ---
  const deleteRequest = async (id) => {
    if (window.confirm("Are you sure you want to delete this post?")) {
      try {
        const response = await fetch(`${API_URL}/${id}`, {
          method: 'DELETE',
        });
        if (response.ok) {
          fetchRequests(); // Refresh data
        }
      } catch (error) {
        console.error("Delete error:", error);
      }
    }
  };

  const filteredRequests = filter === "All" 
    ? requests 
    : requests.filter(req => req.category === filter);

  return (
    <div style={{ maxWidth: '900px', margin: '20px auto', padding: '20px', fontFamily: 'sans-serif' }}>
      <header style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center', borderBottom: '2px solid #333', marginBottom: '20px' }}>
        <h1>Community Help Platform</h1>
        <button 
          onClick={() => setView(view === "user" ? "admin" : "user")}
          style={{ padding: '10px', cursor: 'pointer', borderRadius: '5px', backgroundColor: '#333', color: 'white' }}
        >
          {view === "user" ? "Switch to Admin View" : "Back to User Feed"}
        </button>
      </header>

      {view === "user" ? (
        <>
          <div style={{ background: '#f4f4f4', padding: '20px', borderRadius: '8px', marginBottom: '20px' }}>
            <h3>Post a New Help Request</h3>
            <input placeholder="Title" value={title} onChange={e => setTitle(e.target.value)} style={{display: 'block', width: '96%', padding: '10px', marginBottom: '10px'}} />
            <select value={category} onChange={e => setCategory(e.target.value)} style={{display: 'block', padding: '10px', marginBottom: '10px'}}>
              {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
            <textarea placeholder="How can the community help you?" value={desc} onChange={e => setDesc(e.target.value)} style={{display: 'block', width: '96%', padding: '10px', height: '80px', marginBottom: '10px'}} />
            <button onClick={handlePost} style={{background: '#28a745', color: 'white', padding: '10px 20px', border: 'none', borderRadius: '5px', cursor: 'pointer'}}>Post Request</button>
          </div>

          <div style={{ marginBottom: '20px' }}>
            <strong>Filter by Category: </strong>
            <select onChange={(e) => setFilter(e.target.value)} style={{ padding: '8px' }}>
              <option value="All">All Categories</option>
              {CATEGORIES.map(cat => <option key={cat} value={cat}>{cat}</option>)}
            </select>
          </div>

          <h3>Active Requests Feed</h3>
          {filteredRequests.length === 0 && <p>No requests found.</p>}
          {filteredRequests.map(req => (
            <div key={req.id} style={{ 
                border: '1px solid #ddd', 
                padding: '15px', 
                marginBottom: '15px', 
                borderRadius: '8px',
                backgroundColor: req.status === 'Closed' ? '#f9f9f9' : 'white',
                opacity: req.status === 'Closed' ? 0.7 : 1
            }}>
              <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                <span style={{ fontWeight: 'bold', color: '#007bff' }}>{req.category}</span>
                <span style={{ 
                    padding: '3px 10px', 
                    borderRadius: '20px', 
                    fontSize: '0.8em',
                    backgroundColor: req.status === 'Open' ? '#d4edda' : req.status === 'In Progress' ? '#fff3cd' : '#e2e3e5'
                }}>
                    {req.status}
                </span>
              </div>
              <h4 style={{ margin: '10px 0' }}>{req.title}</h4>
              <p>{req.description}</p>
              
              <div style={{ marginTop: '15px' }}>
                {req.status === "Open" && (
                    <button onClick={() => updateStatus(req.id, "In Progress")} style={{ backgroundColor: '#ffc107', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' }}>
                        Volunteer to Help
                    </button>
                )}
                {req.status === "In Progress" && (
                    <button onClick={() => updateStatus(req.id, "Closed")} style={{ backgroundColor: '#6c757d', color: 'white', border: 'none', padding: '8px 15px', borderRadius: '4px', cursor: 'pointer' }}>
                        Mark as Resolved
                    </button>
                )}
                {req.status === "Closed" && <span>✅ This request is completed.</span>}
              </div>
            </div>
          ))}
        </>
      ) : (
        <section>
          <h3>Admin Monitoring Dashboard</h3>
          <table style={{ width: '100%', borderCollapse: 'collapse', marginTop: '10px' }}>
            <thead>
              <tr style={{ backgroundColor: '#f4f4f4', textAlign: 'left' }}>
                <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Title</th>
                <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Category</th>
                <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Status</th>
                <th style={{ padding: '12px', borderBottom: '2px solid #ddd' }}>Actions</th>
              </tr>
            </thead>
            <tbody>
              {requests.map(req => (
                <tr key={req.id}>
                  <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{req.title}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{req.category}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>{req.status}</td>
                  <td style={{ padding: '12px', borderBottom: '1px solid #eee' }}>
                    <button onClick={() => deleteRequest(req.id)} style={{ color: 'red', border: '1px solid red', background: 'none', cursor: 'pointer', borderRadius: '3px' }}>Delete Post</button>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </section>
      )}
    </div>
  );
}

export default App;