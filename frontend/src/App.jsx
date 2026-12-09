function App() {
  return (
    <div className="app">
      <header className="header">
        <h2>Hospital Management System</h2>
        <p>Hospital Administration Dashboard</p>
      </header>

      <main className="main-content">
        <h1>Welcome to Hospital Management System</h1>
        <p>Your hospital management application is ready.</p>

        <div className="dashboard-cards">
          <div className="dashboard-card">
            <h3>Total Patients</h3>
            <h2>Loading...</h2>
          </div>

          <div className="dashboard-card">
            <h3>Total Doctors</h3>
            <h2>Loading...</h2>
          </div>

          <div className="dashboard-card">
            <h3>Total Appointments</h3>
            <h2>Loading...</h2>
          </div>

          <div className="dashboard-card">
            <h3>Total Admissions</h3>
            <h2>Loading...</h2>
          </div>
        </div>
      </main>
    </div>
  );
}

export default App;