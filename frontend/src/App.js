import React, { useState, useEffect } from 'react';
import Login from './components/Login';
import Users from './components/Users';
import Products from './components/Products';
import { apiService } from './services/api';

function App() {
  const [user, setUser] = useState(null);
  const [activeTab, setActiveTab] = useState('users');

  useEffect(() => {
    // Check if already logged in
    const token = apiService.getToken();
    if (token) {
      // Verify token is still valid by attempting to fetch users
      apiService.getUsers()
        .then(() => setUser({ username: 'Authenticated User' }))
        .catch(() => apiService.clearToken());
    }
  }, []);

  const handleLogin = (response) => {
    setUser(response);
  };

  const handleLogout = () => {
    apiService.clearToken();
    setUser(null);
  };

  if (!user) {
    return <Login onLogin={handleLogin} />;
  }

  return (
    <div style={styles.app}>
      <nav style={styles.nav}>
        <div style={styles.navBrand}>
          <h1 style={styles.brandText}>Microservices Demo</h1>
        </div>
        <div style={styles.navTabs}>
          <button
            onClick={() => setActiveTab('users')}
            style={{
              ...styles.navTab,
              ...(activeTab === 'users' ? styles.navTabActive : {}),
            }}
          >
            Users
          </button>
          <button
            onClick={() => setActiveTab('products')}
            style={{
              ...styles.navTab,
              ...(activeTab === 'products' ? styles.navTabActive : {}),
            }}
          >
            Products
          </button>
        </div>
        <div style={styles.navUser}>
          <span style={styles.username}>{user.username}</span>
          {user.roles && (
            <span style={styles.roles}>
              {user.roles.map(r => r.replace('ROLE_', '')).join(', ')}
            </span>
          )}
          <button onClick={handleLogout} style={styles.logoutButton}>
            Logout
          </button>
        </div>
      </nav>

      <main style={styles.main}>
        <div style={styles.info}>
          <p style={styles.infoText}>
            API Gateway: <code>http://localhost:8080</code> |
            User Service: <code>:8081</code> |
            Product Service: <code>:8082</code>
          </p>
        </div>
        {activeTab === 'users' ? <Users /> : <Products />}
      </main>
    </div>
  );
}

const styles = {
  app: {
    minHeight: '100vh',
    backgroundColor: '#f5f5f5',
  },
  nav: {
    backgroundColor: '#343a40',
    padding: '0 20px',
    display: 'flex',
    alignItems: 'center',
    justifyContent: 'space-between',
    flexWrap: 'wrap',
  },
  navBrand: {
    padding: '15px 0',
  },
  brandText: {
    margin: 0,
    color: 'white',
    fontSize: '20px',
  },
  navTabs: {
    display: 'flex',
    gap: '5px',
  },
  navTab: {
    backgroundColor: 'transparent',
    color: '#adb5bd',
    border: 'none',
    padding: '20px 25px',
    cursor: 'pointer',
    fontSize: '15px',
    transition: 'background-color 0.2s',
  },
  navTabActive: {
    backgroundColor: '#495057',
    color: 'white',
  },
  navUser: {
    display: 'flex',
    alignItems: 'center',
    gap: '15px',
    padding: '15px 0',
  },
  username: {
    color: 'white',
    fontWeight: '500',
  },
  roles: {
    color: '#6c757d',
    fontSize: '12px',
  },
  logoutButton: {
    backgroundColor: '#dc3545',
    color: 'white',
    border: 'none',
    padding: '8px 16px',
    borderRadius: '4px',
    cursor: 'pointer',
  },
  main: {
    maxWidth: '1200px',
    margin: '0 auto',
    padding: '20px',
  },
  info: {
    backgroundColor: '#e9ecef',
    padding: '10px 20px',
    borderRadius: '4px',
    marginBottom: '20px',
  },
  infoText: {
    margin: 0,
    color: '#495057',
    fontSize: '14px',
  },
};

export default App;
