import React, { memo } from "react";

const UserRow = memo(function UserRow({ user, isActive, onSelect }) {
  return (
    <button
      className={`row ${isActive ? "row-active" : ""}`}
      onClick={() => onSelect(user.id)}
      title={`View ${user.name}`}
    >
      <div className="row-title">{user.name}</div>
      <div className="row-sub">@{user.username}</div>
      <div className="row-sub">{user.email}</div>
    </button>
  );
});

export default function UsersList({ users, selectedId, onSelect }) {
  if (!users?.length) return <div>No users.</div>;
  return (
    <div className="list">
      {users.map((u) => (
        <UserRow
          key={String(u.id)}
          user={u}
          isActive={String(u.id) === String(selectedId)}
          onSelect={onSelect}
        />
      ))}
    </div>
  );
}
