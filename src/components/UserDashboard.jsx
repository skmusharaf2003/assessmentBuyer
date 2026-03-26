import { useEffect, useMemo, useState } from 'react';
import { useNavigate } from 'react-router-dom';

const defaultSort = { key: 'name', direction: 'asc' };

export default function UserDashboard() {
  const [users, setUsers] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');
  const [query, setQuery] = useState('');
  const [sortConfig, setSortConfig] = useState(defaultSort);
  const navigate = useNavigate();

  useEffect(() => {
    const controller = new AbortController();

    async function loadUsers() {
      try {
        setLoading(true);
        const response = await fetch('https://jsonplaceholder.typicode.com/users', {
          signal: controller.signal
        });
        if (!response.ok) {
          throw new Error(`Request failed (${response.status})`);
        }
        const data = await response.json();
        setUsers(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Failed to load users. Please try again.');
        }
      } finally {
        setLoading(false);
      }
    }

    loadUsers();
    return () => controller.abort();
  }, []);

  const filteredAndSortedUsers = useMemo(() => {
    const lowerQuery = query.trim().toLowerCase();
    const filtered = users.filter((user) => {
      if (!lowerQuery) return true;
      return (
        user.name.toLowerCase().includes(lowerQuery) ||
        user.email.toLowerCase().includes(lowerQuery)
      );
    });

    return filtered.sort((a, b) => {
      const left = sortConfig.key === 'company' ? a.company.name : a.name;
      const right = sortConfig.key === 'company' ? b.company.name : b.name;
      const comparison = left.localeCompare(right);
      return sortConfig.direction === 'asc' ? comparison : comparison * -1;
    });
  }, [users, query, sortConfig]);

  function handleSort(key) {
    setSortConfig((current) => {
      if (current.key !== key) {
        return { key, direction: 'asc' };
      }
      return {
        key,
        direction: current.direction === 'asc' ? 'desc' : 'asc'
      };
    });
  }

  function sortLabel(key) {
    if (sortConfig.key !== key) return '↕';
    return sortConfig.direction === 'asc' ? '↑' : '↓';
  }

  return (
    <main className="page">
      <section className="card">
        <header className="header-row">
          <h1>User Directory Dashboard</h1>
          <input
            aria-label="Search users"
            className="search-input"
            placeholder="Search by name or email"
            value={query}
            onChange={(event) => setQuery(event.target.value)}
          />
        </header>

        {loading && <p>Loading users...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && (
          <div className="table-wrap">
            <table>
              <thead>
                <tr>
                  <th>
                    <button type="button" onClick={() => handleSort('name')}>
                      Name {sortLabel('name')}
                    </button>
                  </th>
                  <th>Email</th>
                  <th>Phone</th>
                  <th>
                    <button type="button" onClick={() => handleSort('company')}>
                      Company {sortLabel('company')}
                    </button>
                  </th>
                </tr>
              </thead>
              <tbody>
                {filteredAndSortedUsers.map((user) => (
                  <tr
                    key={user.id}
                    className="clickable-row"
                    onClick={() => navigate(`/users/${user.id}`)}
                  >
                    <td>{user.name}</td>
                    <td>{user.email}</td>
                    <td>{user.phone}</td>
                    <td>{user.company.name}</td>
                  </tr>
                ))}
              </tbody>
            </table>
            {filteredAndSortedUsers.length === 0 && (
              <p className="empty">No users found for this search.</p>
            )}
          </div>
        )}
      </section>
    </main>
  );
}
