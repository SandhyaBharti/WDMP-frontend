import React, { useState } from 'react';
import axios from 'axios';

const TaskItem = ({ task, onTaskUpdated, onTaskDeleted }) => {
  const [isEditing, setIsEditing] = useState(false);
  const [editData, setEditData] = useState({
    title: task.title,
    description: task.description || '',
    priority: task.priority,
    dueDate: task.dueDate ? task.dueDate.split('T')[0] : '',
    reminder: task.reminder ? task.reminder.split('T')[0] : ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setEditData({
      ...editData,
      [e.target.name]: e.target.value
    });
  };

  const handleComplete = async () => {
    try {
      const response = await axios.put(`http://localhost:5000/api/tasks/${task._id}`, {
        completed: !task.completed
      });

      if (response.data.success) {
        onTaskUpdated();
      }
    } catch (error) {
      setError('Error updating task');
      console.error('Error updating task:', error);
    }
  };

  const handleUpdate = async (e) => {
    e.preventDefault();
    
    if (!editData.title.trim()) {
      return setError('Please enter a task title');
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.put(`http://localhost:5000/api/tasks/${task._id}`, {
        ...editData,
        dueDate: editData.dueDate || undefined,
        reminder: editData.reminder || undefined
      });

      if (response.data.success) {
        setIsEditing(false);
        onTaskUpdated();
        setError('');
      } else {
        setError(response.data.message);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Error updating task');
    } finally {
      setLoading(false);
    }
  };

  const handleDelete = async () => {
    if (window.confirm('Are you sure you want to delete this task?')) {
      try {
        const response = await axios.delete(`http://localhost:5000/api/tasks/${task._id}`);
        
        if (response.data.success) {
          onTaskDeleted();
        }
      } catch (error) {
        setError('Error deleting task');
        console.error('Error deleting task:', error);
      }
    }
  };

  const getPriorityClass = (priority) => {
    switch (priority) {
      case 'High': return 'priority-high';
      case 'Medium': return 'priority-medium';
      case 'Low': return 'priority-low';
      default: return '';
    }
  };

  const formatDate = (dateString) => {
    if (!dateString) return 'Not set';
    return new Date(dateString).toLocaleDateString('en-US', {
      year: 'numeric',
      month: 'short',
      day: 'numeric',
      hour: '2-digit',
      minute: '2-digit'
    });
  };

  if (isEditing) {
    return (
      <div className="task-item editing">
        <form className="edit-form" onSubmit={handleUpdate}>
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <input
              type="text"
              name="title"
              value={editData.title}
              onChange={handleChange}
              required
            />
          </div>
          
          <div className="form-group">
            <textarea
              name="description"
              value={editData.description}
              onChange={handleChange}
              placeholder="Description"
              rows="2"
            />
          </div>
          
          <div className="form-row">
            <select 
              name="priority" 
              value={editData.priority} 
              onChange={handleChange}
            >
              <option value="Low">Low</option>
              <option value="Medium">Medium</option>
              <option value="High">High</option>
            </select>
            
            <input
              type="date"
              name="dueDate"
              value={editData.dueDate}
              onChange={handleChange}
            />
          </div>
          
          <div className="form-actions">
            <button 
              type="button" 
              onClick={() => setIsEditing(false)}
              className="cancel-btn"
              disabled={loading}
            >
              Cancel
            </button>
            <button 
              type="submit" 
              disabled={loading}
              className="submit-btn"
            >
              {loading ? 'Saving...' : 'Save'}
            </button>
          </div>
        </form>
      </div>
    );
  }

  return (
    <div className={`task-item ${task.completed ? 'completed' : ''}`}>
      {error && <div className="error-message">{error}</div>}
      
      <div className="task-header">
        <div className="task-title-section">
          <input
            type="checkbox"
            checked={task.completed}
            onChange={handleComplete}
            className="complete-checkbox"
          />
          <div className="task-text-content">
            <h3 className={task.completed ? 'completed-text' : ''}>
              {task.title}
            </h3>
            {task.description && (
              <p className="task-description">{task.description}</p>
            )}
          </div>
          <span className={`priority-badge ${getPriorityClass(task.priority)}`}>
            {task.priority}
          </span>
        </div>
        
        <div className="task-actions">
          <button 
            onClick={() => setIsEditing(true)}
            className="edit-btn"
            disabled={loading}
          >
            Edit
          </button>
          <button 
            onClick={handleDelete}
            className="delete-btn"
            disabled={loading}
          >
            Delete
          </button>
        </div>
      </div>

      <div className="task-meta">
        {task.dueDate && (
          <span className="due-date">
            📅 Due: {formatDate(task.dueDate)}
          </span>
        )}
        {task.reminder && (
          <span className="reminder">
            ⏰ Reminder: {formatDate(task.reminder)}
          </span>
        )}
        <span className="created-date">
          🕒 Created: {formatDate(task.createdAt)}
        </span>
      </div>
    </div>
  );
};

export default TaskItem;