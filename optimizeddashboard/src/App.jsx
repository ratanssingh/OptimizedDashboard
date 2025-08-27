import React, { lazy, Suspense, useCallback, useMemo, useState } from "react";
import useSWR, { useSWRConfig } from "swr";
import ErrorBoundary from "./components/ErrorBoundary.jsx";

const AddUserForm = lazy(() => import("./components/AddUserForm.jsx"));
const UserDetails = lazy(() => import("./components/UserDetails.jsx"));
const UsersList = lazy(() => import("./components/UserList.jsx"));

const API = "https://jsonplaceholder.typicode.com/users";

export default function App() {
  const { data: users = [], error, isLoading, mutate } = useSWR(API);
  const { mutate: mutateGlobal } = useSWRConfig();

  const [selectedId, setSelectedId] = useState(null);
  const [query, setQuery] = useState("");
  const [page, setPage] = useState(1);
  const pageSize = 5;

  
  const handleSelect = useCallback((id) => {
    setSelectedId(String(id));
  }, []);

  
  const handleCreateUser = useCallback(
    async (formData) => {
      const localId = `local-${Date.now()}`;
      const optimistic = { id: localId, ...formData };

     
      await mutate(
        (current) => [optimistic, ...(current || [])],
        { revalidate: false }
      );

      
      await mutateGlobal(`${API}/${localId}`, optimistic, { revalidate: false });

      
      setSelectedId(localId);
      setPage(1);
      setQuery("");
    },
    [mutate, mutateGlobal]
  );


  const filtered = useMemo(() => {
    const q = query.trim().toLowerCase();
    if (!q) return users;
    return users.filter((u) =>
      [u.name, u.email, u.username]
        .filter(Boolean)
        .some((v) => String(v).toLowerCase().includes(q))
    );
  }, [users, query]);

  const totalPages = Math.max(1, Math.ceil(filtered.length / pageSize));
  const pageItems = useMemo(() => {
    const start = (page - 1) * pageSize;
    return filtered.slice(start, start + pageSize);
  }, [filtered, page]);

  if (error) return <div className="container">Failed to load users.</div>;

  return (
    <div className="container">
      <header className="header">
        <h1>Optimized User Dashboard</h1>
      </header>

      <section className="controls">
        <input
          value={query}
          onChange={(e) => {
            setQuery(e.target.value);
            setPage(1);
          }}
          placeholder="Search by name, email, or username"
          className="input"
        />
        <div className="pagination">
          <button
            disabled={page === 1}
            onClick={() => setPage((p) => Math.max(1, p - 1))}
          >
            ◀ Prev
          </button>
          <span>
            Page {page} / {totalPages}
          </span>
          <button
            disabled={page === totalPages}
            onClick={() => setPage((p) => Math.min(totalPages, p + 1))}
          >
            Next ▶
          </button>
        </div>
      </section>

      <main className="grid">
        <ErrorBoundary>
          <Suspense fallback={<div className="card">Loading form…</div>}>
            <AddUserForm onCreate={handleCreateUser} />
          </Suspense>
        </ErrorBoundary>

        <div className="grid-col">
          <div className="card">
            <h2>Users</h2>
            {isLoading ? (
              <div>Loading users…</div>
            ) : (
              <ErrorBoundary>
                <Suspense fallback={<div>Loading list…</div>}>
                  <UsersList
                    users={pageItems}
                    selectedId={selectedId}
                    onSelect={handleSelect}
                  />
                </Suspense>
              </ErrorBoundary>
            )}
          </div>
        </div>

        <div className="grid-col">
          <div className="card">
            <h2>Details</h2>
            <ErrorBoundary>
              <Suspense fallback={<div>Loading details…</div>}>
                {selectedId ? (
                  <UserDetails userId={selectedId} />
                ) : (
                  <div>Select a user…</div>
                )}
              </Suspense>
            </ErrorBoundary>
          </div>
        </div>
      </main>
    </div>
  );
}
