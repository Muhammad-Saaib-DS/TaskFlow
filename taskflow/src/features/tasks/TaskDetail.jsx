import { useState, useEffect } from 'react';
import { useParams, useNavigate, Link } from 'react-router-dom';
import { useSelector, useDispatch } from 'react-redux';
import useFetch from '../../hooks/useFetch';
import { updateTask, deleteTask } from './tasksSlice';

function TaskDetail() {
  const { id } = useParams();
  const dispatch = useDispatch();
  const navigate = useNavigate();

  // First, check if the task is already in Redux (came from the list)
  const taskFromStore = useSelector((state) =>
    state.tasks.items.find((t) => t.id === Number(id))
  );

  // Fallback: fetch it directly if not found in store (e.g. page was refreshed)
  const { data: fetchedTask, loading, error } = useFetch(
    taskFromStore ? null : `/todos/${id}`
  );

  const task = taskFromStore || fetchedTask;

  const [isEditing, setIsEditing] = useState(false);
  const [editText, setEditText] = useState('');
  const [formError, setFormError] = useState('');
  const [saving, setSaving] = useState(false);

  // Sync the edit input whenever the task data becomes available
  useEffect(() => {
    if (task) {
      setEditText(task.todo);
    }
  }, [task]);

  async function handleSave(e) {
    e.preventDefault();

    if (!editText.trim()) {
      setFormError('Task text cannot be empty.');
      return;
    }

    setFormError('');
    setSaving(true);

    const result = await dispatch(
  updateTask({ id: task.id, todo: editText, completed: task.completed, isLocal: task.isLocal })
    );

    setSaving(false);

    if (updateTask.fulfilled.match(result)) {
      setIsEditing(false);
    } else {
      setFormError('Failed to save changes.');
    }
  }

  async function handleDelete() {
    const confirmed = window.confirm('Are you sure you want to delete this task?');
    if (!confirmed) return;

    const result = await dispatch(deleteTask(task));

    if (deleteTask.fulfilled.match(result)) {
      navigate('/dashboard');
    }
  }

  // Loading state (only relevant when we had to fetch, not when it came from store)
  if (!taskFromStore && loading) {
    return <p>Loading task...</p>;
  }

  // Error / not found state
  if (!task) {
    return (
      <div>
        <p style={{ color: 'red' }}>
          {error || 'Task not found.'}
        </p>
        <Link to="/dashboard">Back to Dashboard</Link>
      </div>
    );
  }

  return (
    <div>
      <div className="page-header">
        <h1>Task Detail</h1>
      </div>

      <div className="card">
        <div className="detail-field">
          <div className="label">ID</div>
          <div className="value">{task.id}</div>
        </div>

        {isEditing ? (
          <form onSubmit={handleSave} className="form-group">
            <input className="input" type="text" value={editText} onChange={(e) => setEditText(e.target.value)} />
            <div className="detail-actions">
              <button className="btn btn-primary" type="submit" disabled={saving}>
                {saving ? 'Saving...' : 'Save'}
              </button>
              <button className="btn btn-secondary" type="button" onClick={() => setIsEditing(false)}>
                Cancel
              </button>
            </div>
            {formError && <p className="error-text">{formError}</p>}
          </form>
        ) : (
          <div className="detail-field">
            <div className="label">Task</div>
            <div className="value">{task.todo}</div>
          </div>
        )}

        <div className="detail-field">
          <div className="label">Status</div>
          <span className={`status-badge ${task.completed ? 'completed' : 'pending'}`}>
            {task.completed ? 'Completed' : 'Pending'}
          </span>
        </div>

        {!isEditing && (
          <div className="detail-actions">
            <button className="btn btn-secondary" onClick={() => setIsEditing(true)}>Edit</button>
            <button className="btn btn-danger" onClick={handleDelete}>Delete</button>
          </div>
        )}
      </div>

      <p style={{ marginTop: '1rem' }}>
        <Link to="/dashboard">← Back to Dashboard</Link>
      </p>
    </div>
  );
}

export default TaskDetail;