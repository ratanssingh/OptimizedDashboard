import React from "react";
import useSWR, { useSWRConfig } from "swr";

const API = "https://jsonplaceholder.typicode.com/users";

export default function UserDetails({ userId }) {
  const isLocal = String(userId).startsWith("local-");
  const { cache } = useSWRConfig();


  const localKey = `${API}/${userId}`;
  const localUser = isLocal ? cache.get(localKey) : null;

  const { data: user, error, isLoading } = useSWR(
    isLocal ? null : `${API}/${userId}` 
  );

  if (isLocal && !localUser) return <div>No data for {userId}</div>;
  if (!isLocal) {
    if (isLoading) return <div>Loading…</div>;
    if (error) return <div>Failed to load user.</div>;
    if (!user?.id) return <div>No user found.</div>;
  }

  const u = isLocal ? localUser : user;

  return (
    <div>
      <h3>
        {u.name} (@{u.username})
      </h3>
      <ul className="details">
        <li><strong>Email:</strong> {u.email}</li>
        <li><strong>Phone:</strong> {u.phone || "—"}</li>
        <li><strong>Website:</strong> {u.website || "—"}</li>
        <li><strong>Company:</strong> {u.company?.name || "—"}</li>
      </ul>
    </div>
  );
}
