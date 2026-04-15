import React, { useState } from 'react';
import axios from 'axios';

function App() {
  const [employee, setEmployee] = useState('');
  const [days, setDays] = useState('');
  const [approved, setApproved] = useState(false);
  const [tasks, setTasks] = useState([]);
  const [message, setMessage] = useState('');
  const [loading, setLoading] = useState(false);

  const API_BASE = import.meta.env.VITE_API_BASE || 'https://camunda-backend-8amz.onrender.com';

  const startProcess = async () => {
    if (!employee || !days) {
      setMessage('Please fill in employee name and days.');
      return;
    }
    setLoading(true);
    try {
      const response = await axios.post(`${API_BASE}/start`, {
        employee,
        days: parseInt(days),
        approved,
      });
      setMessage(`Process started successfully! Instance ID: ${response.data.id}`);
      setEmployee('');
      setDays('');
      setApproved(false);
    } catch (error) {
      setMessage(`Error starting process: ${error.response?.data?.error || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const fetchTasks = async () => {
    setLoading(true);
    try {
      const response = await axios.get(`${API_BASE}/tasks`);
      setTasks(response.data);
      setMessage(`Fetched ${response.data.length} tasks.`);
    } catch (error) {
      setMessage(`Error fetching tasks: ${error.response?.data?.error || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  const completeTask = async (taskId, approvedValue) => {
    setLoading(true);
    try {
      await axios.post(`${API_BASE}/complete/${taskId}`, { approved: approvedValue });
      setMessage(`Task ${taskId} completed with approved: ${approvedValue}!`);
      fetchTasks(); // Refresh tasks
    } catch (error) {
      setMessage(`Error completing task: ${error.response?.data?.error || error.message}`);
    } finally {
      setLoading(false);
    }
  };

  return (
    <div style={{ padding: '20px', fontFamily: 'Arial, sans-serif' }}>
      <h1>Leave Approval Workflow</h1>
      <p>{message}</p>
      {loading && <p>Loading...</p>}

      <div style={{ marginBottom: '20px', border: '1px solid #ccc', padding: '10px' }}>
        <h2>Start a New Leave Request</h2>
        <input
          type="text"
          placeholder="Employee Name"
          value={employee}
          onChange={(e) => setEmployee(e.target.value)}
          style={{ marginRight: '10px' }}
        />
        <input
          type="number"
          placeholder="Days"
          value={days}
          onChange={(e) => setDays(e.target.value)}
          style={{ marginRight: '10px' }}
        />
        <label>
          <input
            type="checkbox"
            checked={approved}
            onChange={(e) => setApproved(e.target.checked)}
          />
          Pre-Approved
        </label>
        <button onClick={startProcess} disabled={loading} style={{ marginLeft: '10px' }}>
          Start Process
        </button>
      </div>

      <div style={{ marginBottom: '20px', border: '1px solid #ccc', padding: '10px' }}>
        <h2>Tasks</h2>
        <button onClick={fetchTasks} disabled={loading}>
          Fetch Tasks
        </button>
        <ul>
          {tasks.map((task) => (
            <li key={task.id} style={{ marginBottom: '10px' }}>
              <strong>{task.name}</strong> (ID: {task.id}) - Created: {new Date(task.created).toLocaleString()}
              <button
                onClick={() => completeTask(task.id, true)}
                disabled={loading}
                style={{ marginLeft: '10px', backgroundColor: 'green', color: 'white' }}
              >
                Approve
              </button>
              <button
                onClick={() => completeTask(task.id, false)}
                disabled={loading}
                style={{ marginLeft: '5px', backgroundColor: 'red', color: 'white' }}
              >
                Reject
              </button>
            </li>
          ))}
        </ul>
      </div>
    </div>
  );
}

export default App;
