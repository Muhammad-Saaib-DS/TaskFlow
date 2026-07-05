function About() {
  return (
    <div className="auth-page">
      <div className="card" style={{ maxWidth: '500px' }}>
        <h2>About TaskFlow</h2>
        <p style={{ marginTop: '1rem', color: 'var(--text-secondary)' }}>
          TaskFlow is a personal task and project management dashboard built
          to demonstrate modern React development practices — routing,
          global state management, API integration, and clean UI design.
        </p>

        <h3 style={{ marginTop: '1.5rem', fontSize: '1rem' }}>Built With</h3>
        <ul style={{ marginTop: '0.5rem', color: 'var(--text-secondary)', lineHeight: '1.8' }}>
          <li>React + Vite</li>
          <li>React Router v6</li>
          <li>Redux Toolkit</li>
          <li>Context API</li>
          <li>Axios</li>
        </ul>
      </div>
    </div>
  );
}

export default About;