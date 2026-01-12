import React, { useEffect, useState } from 'react';
import { helpService } from '../services/helpService';

const Dashboard = () => {
    const [requests, setRequests] = useState([]);
    const [title, setTitle] = useState('');
    const [loading, setLoading] = useState(false);

    // 1. Function to fetch data from the backend
    const loadData = async () => {
        setLoading(true);
        try {
            const data = await helpService.getRequests();
            // Ensure the data is an array before setting state
            setRequests(Array.isArray(data) ? data : []);
        } catch (err) {
            console.error("Failed to load data from Flask:", err);
        } finally {
            setLoading(false);
        }
    };

    // 2. Load data when the page first opens
    useEffect(() => { 
        loadData(); 
    }, []);

    // 3. Function to handle the "Post" button click
    const handleSubmit = async (e) => {
        e.preventDefault();
        
        // Prevent empty submissions
        if (!title.trim()) {
            alert("Please enter a request title");
            return;
        }

        try {
            // Match the field names exactly with your backend models.py
            await helpService.createRequest({ 
                title: title, 
                description: "User submitted request", 
                category: "General" 
            });

            setTitle('');   // Clear the input box
            await loadData(); // Refresh the list to show the new request
        } catch (err) {
            alert("Could not post request. Is the backend running?");
            console.error("Post failed:", err);
        }
    };

    return (
        <div style={{ padding: '40px', fontFamily: 'Arial, sans-serif', maxWidth: '800px', margin: '0 auto' }}>
            <h1 style={{ color: '#333' }}>Community Help Platform</h1>
            
            <form onSubmit={handleSubmit} style={{ marginBottom: '30px', display: 'flex', gap: '10px' }}>
                <input 
                    value={title} 
                    onChange={(e) => setTitle(e.target.value)} 
                    placeholder="What do you need help with?" 
                    style={{ padding: '12px', width: '100%', borderRadius: '4px', border: '1px solid #ccc' }}
                />
                <button 
                    type="submit" 
                    style={{ padding: '10px 20px', backgroundColor: '#007bff', color: 'white', border: 'none', borderRadius: '4px', cursor: 'pointer' }}
                >
                    Post Request
                </button>
            </form>

            <hr />

            <h3>Active Requests:</h3>
            
            {loading ? (
                <p>Connecting to server...</p>
            ) : requests.length > 0 ? (
                requests.map(req => (
                    <div key={req.id} style={{ border: '1px solid #ddd', padding: '15px', margin: '15px 0', borderRadius: '8px', backgroundColor: '#f9f9f9' }}>
                        <div style={{ display: 'flex', justifyContent: 'space-between' }}>
                            <strong style={{ fontSize: '1.2em' }}>{req.title}</strong>
                            <span style={{ 
                                padding: '4px 8px', 
                                borderRadius: '4px', 
                                backgroundColor: req.status === 'Open' ? '#d4edda' : '#fff3cd',
                                color: req.status === 'Open' ? '#155724' : '#856404',
                                fontSize: '0.8em'
                            }}>
                                {req.status}
                            </span>
                        </div>
                        <p style={{ color: '#666', marginTop: '10px' }}>{req.description}</p>
                    </div>
                ))
            ) : (
                <p style={{ color: '#999', fontStyle: 'italic' }}>No requests found. Be the first to ask for help!</p>
            )}
        </div>
    );
};

export default Dashboard;