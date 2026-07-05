import { useEffect, useState } from 'react';
import { useDispatch, useSelector } from 'react-redux';
import { Link } from 'react-router-dom';
import { fetchTasks, setSearch, setStatusFilter, setSortBy, toggleTaskLocally } from './tasksSlice';
import useDebounce from '../../hooks/useDebounce';
import TaskForm from './TaskForm';

const PAGE_SIZE = 5;

function TaskList() {
  const dispatch = useDispatch();
  const { items, status, error, filters } = useSelector((state) => state.tasks);
  const debouncedSearch = useDebounce(filters.search, 400);
  const [currentPage, setCurrentPage] = useState(1);

  useEffect(() => {
    dispatch(fetchTasks());
  }, [dispatch]);

  useEffect(() => {
    setCurrentPage(1);
  }, [debouncedSearch, filters.statusFilter, filters.sortBy]);

  let processedTasks = items.filter((task) => {
    const matchesSearch = task.todo.toLowerCase().includes(debouncedSearch.toLowerCase());
    const matchesStatus =
      filters.statusFilter === 'all' ? true : filters.statusFilter === 'completed' ? task.completed : !task.completed;
    return matchesSearch && matchesStatus;
  });

  if (filters.sortBy === 'alphabetical') {
    processedTasks = [...processedTasks].sort((a, b) => a.todo.localeCompare(b.todo));
  } else if (filters.sortBy === 'status') {
    processedTasks = [...processedTasks].sort((a, b) => a.completed - b.completed);
  }

  const totalPages = Math.ceil(processedTasks.length / PAGE_SIZE);
  const startIndex = (currentPage - 1) * PAGE_SIZE;
  const paginatedTasks = processedTasks.slice(startIndex, startIndex + PAGE_SIZE);

  return (
    <div>
      <div className="page-header">
        <h1>Tasks</h1>
      </div>

      <div className="card" style={{ marginBottom: '1.5rem' }}>
        <TaskForm />
      </div>

      <div className="filters-row">
        <input
          className="input"
          type="text"
          placeholder="Search tasks..."
          value={filters.search}
          onChange={(e) => dispatch(setSearch(e.target.value))}
        />
        <select className="input" value={filters.statusFilter} onChange={(e) => dispatch(setStatusFilter(e.target.value))}>
          <option value="all">All</option>
          <option value="completed">Completed</option>
          <option value="pending">Pending</option>
        </select>
        <select className="input" value={filters.sortBy} onChange={(e) => dispatch(setSortBy(e.target.value))}>
          <option value="default">Default Order</option>
          <option value="alphabetical">Sort: A-Z</option>
          <option value="status">Sort: Status</option>
        </select>
      </div>

      {status === 'loading' && <p className="state-message">Loading tasks...</p>}
      {status === 'failed' && <p className="state-message error-text">{error}</p>}
      {status === 'succeeded' && processedTasks.length === 0 && (
        <p className="state-message">No tasks match your search/filter.</p>
      )}

      <ul className="task-list">
        {paginatedTasks.map((task) => (
          <li key={task.id} className={`task-item ${task.completed ? 'completed' : ''}`}>
            <input type="checkbox" checked={task.completed} onChange={() => dispatch(toggleTaskLocally(task.id))} />
            <Link to={`/projects/${task.id}`}>{task.todo}</Link>
            <span className={`status-badge ${task.completed ? 'completed' : 'pending'}`}>
              {task.completed ? 'Done' : 'Pending'}
            </span>
          </li>
        ))}
      </ul>

      {totalPages > 1 && (
        <div className="pagination">
          <button className="btn btn-secondary" onClick={() => setCurrentPage((p) => Math.max(p - 1, 1))} disabled={currentPage === 1}>
            Previous
          </button>
          <span>Page {currentPage} of {totalPages}</span>
          <button className="btn btn-secondary" onClick={() => setCurrentPage((p) => Math.min(p + 1, totalPages))} disabled={currentPage === totalPages}>
            Next
          </button>
        </div>
      )}
    </div>
  );
}

export default TaskList;