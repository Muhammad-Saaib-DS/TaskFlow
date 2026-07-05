import { useState } from 'react';
import { useDispatch } from 'react-redux';
import axiosInstance from '../../api/axiosInstance';
import {
  addTaskOptimistic,
  removeTaskOptimistic,
  confirmOptimisticTask,
} from './tasksSlice';

function TaskForm({ onSuccess }) {
  const [todo, setTodo] = useState('');
  const [error, setError] = useState('');

  const dispatch = useDispatch();

  function validate() {
    if (!todo.trim()) return 'Task text cannot be empty.';
    if (todo.trim().length < 3) return 'Task must be at least 3 characters.';
    return '';
  }

  async function handleSubmit(e) {
    e.preventDefault();

    const validationError = validate();
    if (validationError) {
      setError(validationError);
      return;
    }

    setError('');

    // 1. Create a temporary task and show it immediately
    const tempId = Date.now();
    const optimisticTask = {
      id: tempId,
      tempId,
      todo,
      completed: false,
    };

    dispatch(addTaskOptimistic(optimisticTask));
    setTodo(''); // clear input right away - feels instant

    // 2. Fire the real API call in the background
    try {
      const response = await axiosInstance.post('/todos/add', {
        todo: optimisticTask.todo,
        completed: false,
        userId: 1,
      });

      // 3a. Success - swap temp task for the real one
      dispatch(confirmOptimisticTask({ tempId, realTask: response.data }));

      if (onSuccess) onSuccess();
    } catch (err) {
      // 3b. Failure - roll back, remove the fake task, show an error
      dispatch(removeTaskOptimistic(tempId));
      setError('Failed to add task. Please try again.');
    }
  }

  return (
    <form onSubmit={handleSubmit} className="task-form-row">
      <input
        className="input"
        type="text"
        placeholder="Add a new task..."
        value={todo}
        onChange={(e) => setTodo(e.target.value)}
      />
      <button className="btn btn-primary" type="submit">Add Task</button>
      {error && <p className="error-text">{error}</p>}
    </form>
  );
}

export default TaskForm;