import { useEffect, useState } from 'react';
import { Link, useParams } from 'react-router-dom';

export default function UserDetail() {
  const { id } = useParams();
  const [user, setUser] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState('');

  useEffect(() => {
    const controller = new AbortController();

    async function loadUser() {
      try {
        setLoading(true);
        const response = await fetch(`https://jsonplaceholder.typicode.com/users/${id}`, {
          signal: controller.signal
        });
        if (!response.ok) {
          throw new Error(`Request failed (${response.status})`);
        }
        const data = await response.json();
        setUser(data);
      } catch (err) {
        if (err.name !== 'AbortError') {
          setError('Failed to load user details.');
        }
      } finally {
        setLoading(false);
      }
    }

    loadUser();
    return () => controller.abort();
  }, [id]);

  return (
    <main className="page">
      <section className="card detail-card">
        <Link className="back-link" to="/">
          ← Back to dashboard
        </Link>
        {loading && <p>Loading user detail...</p>}
        {error && <p className="error">{error}</p>}

        {!loading && !error && user && (
          <div>
            <h1>{user.name}</h1>
            <ul className="detail-list">
              <li>
                <strong>Username:</strong> {user.username}
              </li>
              <li>
                <strong>Email:</strong> {user.email}
              </li>
              <li>
                <strong>Phone:</strong> {user.phone}
              </li>
              <li>
                <strong>Website:</strong> {user.website}
              </li>
              <li>
                <strong>Company:</strong> {user.company?.name}
              </li>
              <li>
                <strong>Catch Phrase:</strong> {user.company?.catchPhrase}
              </li>
              <li>
                <strong>Address:</strong> {user.address?.suite}, {user.address?.street},{' '}
                {user.address?.city} {user.address?.zipcode}
              </li>
            </ul>
          </div>
        )}
      </section>
    </main>
  );
}
