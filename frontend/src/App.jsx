import { useEffect, useState } from 'react';
import axios from 'axios';
import './App.css';

const API = 'http://localhost:5000/api/tasks';

function App() {
  const [tasks, setTasks] = useState([]);
  const [title, setTitle] = useState('');
  const [editingId, setEditingId] = useState(null);
  const [editTitle, setEditTitle] = useState('');
  const [error, setError] = useState('');

  const loadTasks = async () => {
    try {
      const res = await axios.get(API);
      setTasks(res.data);
    } catch (err) {
      setError('Could not load tasks. Is the server running?');
    }
  };

  useEffect(() => {
    loadTasks();
  }, []);

  const addTask = async (e) => {
    e.preventDefault();
    if (!title.trim()) {
      setError('Please enter a task title');
      return;
    }
    try {
      await axios.post(API, { title });
      setTitle('');
      setError('');
      loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not add task');
    }
  };

  const toggleTask = async (task) => {
    try {
      await axios.put(`${API}/${task._id}`, { completed: !task.completed });
      loadTasks();
    } catch (err) {
      setError('Could not update task');
    }
  };

  const saveEdit = async (id) => {
    try {
      await axios.put(`${API}/${id}`, { title: editTitle });
      setEditingId(null);
      setError('');
      loadTasks();
    } catch (err) {
      setError(err.response?.data?.message || 'Could not edit task');
    }
  };

  const deleteTask = async (id) => {
    try {
      await axios.delete(`${API}/${id}`);
      loadTasks();
    } catch (err) {
      setError('Could not delete task');
    }
  };

  return (
    <div className="container">
      <h1>Task Manager</h1>

      <form className="add-form" onSubmit={addTask}>
        <input
          value={title}
          onChange={(e) => setTitle(e.target.value)}
          placeholder="Enter a new task"
        />
        <button type="submit">Add</button>
      </form>

      {error && <p className="error">{error}</p>}

      {tasks.length === 0 && <p className="empty">No tasks yet</p>}

      {tasks.map((task) => (
        <div className="task" key={task._id}>
          <input
            type="checkbox"
            checked={task.completed}
            onChange={() => toggleTask(task)}
          />

          {editingId === task._id ? (
            <>
              <input
                className="edit-input"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
              />
              <button onClick={() => saveEdit(task._id)}>Save</button>
              <button className="secondary" onClick={() => setEditingId(null)}>
                Cancel
              </button>
            </>
          ) : (
            <>
              <span className={task.completed ? 'done' : ''}>{task.title}</span>
              <button
                className="secondary"
                onClick={() => {
                  setEditingId(task._id);
                  setEditTitle(task.title);
                }}
              >
                Edit
              </button>
              <button className="delete" onClick={() => deleteTask(task._id)}>
                Delete
              </button>
            </>
          )}
        </div>
      ))}
    </div>
  );
}

export default App;