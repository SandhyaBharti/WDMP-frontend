import React, { useState } from 'react';
import axios from 'axios';

const TaskForm = ({ onTaskCreated }) => {
  const [isOpen, setIsOpen] = useState(false);
  const [formData, setFormData] = useState({
    title: '',
    description: '',
    priority: 'Medium',
    dueDate: '',
    reminder: ''
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');

  const handleChange = (e) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value
    });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    
    if (!formData.title.trim()) {
      return setError('Please enter a task title');
    }

    setLoading(true);
    setError('');

    try {
      const response = await axios.post('http://localhost:5000/api/tasks', {
        ...formData,
        dueDate: formData.dueDate || undefined,
        reminder: formData.reminder || undefined
      });

      if (response.data.success) {
        setFormData({
          title: '',
          description: '',
          priority: 'Medium',
          dueDate: '',
          reminder: ''
        });
        setIsOpen(false);
        onTaskCreated();
        setError('');
      } else {
        setError(response.data.message);
      }
    } catch (error) {
      setError(error.response?.data?.message || 'Error creating task');
    } finally {
      setLoading(false);
    }
  };

  const handleCancel = () => {
    setFormData({
      title: '',
      description: '',
      priority: 'Medium',
      dueDate: '',
      reminder: ''
    });
    setError('');
    setIsOpen(false);
  };

  return (
    <div className="task-form-section">
      {!isOpen ? (
        <button 
          className="add-task-btn"
          onClick={() => setIsOpen(true)}
        >
          + Add New Task
        </button>
      ) : (
        <form className="task-form" onSubmit={handleSubmit}>
          <h3>Add New Task</h3>
          
          {error && <div className="error-message">{error}</div>}
          
          <div className="form-group">
            <input
              type="text"
              name="title"
              placeholder="Task Title *"
              value={formData.title}
              onChange={handleChange}
              required
            />
          </div>

          <div className="form-group">
            <textarea
              name="description"
              placeholder="Description (optional)"
              value={formData.description}
              onChange={handleChange}
              rows="3"
            />
          </div>

          <div className="form-row">
            <div className="form-group">
              <label>Priority:</label>
              <select 
                name="priority" 
                value={formData.priority} 
                onChange={handleChange}
              >
                <option value="Low">Low</option>
                <option value="Medium">Medium</option>
                <option value="High">High</option>
              </select>
            </div>

            <div className="form-group">
              <label>Due Date:</label>
              <input
                type="datetime-local"
                name="dueDate"
                value={formData.dueDate}
                onChange={handleChange}
              />
            </div>
          </div>

          <div className="form-group">
            <label>Set Reminder:</label>
            <input
              type="datetime-local"
              name="reminder"
              value={formData.reminder}
              onChange={handleChange}
            />
          </div>

          <div className="form-actions">
            <button 
              type="button" 
              onClick={handleCancel}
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
              {loading ? 'Adding...' : 'Add Task'}
            </button>
          </div>
        </form>
      )}
    </div>
  );
};

export default TaskForm;