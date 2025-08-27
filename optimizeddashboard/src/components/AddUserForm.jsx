import React from "react";
import { useForm } from "react-hook-form";

export default function AddUserForm({ onCreate }) {
  const {
    register,
    handleSubmit,
    reset,
    formState: { errors, isSubmitting },
  } = useForm({
    defaultValues: { name: "", email: "", username: "" },
    mode: "onBlur",
  });

  const onSubmit = async (values) => {
    
    await onCreate(values);
    reset();
  };

  return (
    <form className="card" onSubmit={handleSubmit(onSubmit)} noValidate>
      <h2>Add User</h2>

      <label className="label">
        Name
        <input
          className="input"
          {...register("name", { required: "Name is required" })}
          placeholder="Jane Doe"
        />
        {errors.name && <span className="error">{errors.name.message}</span>}
      </label>

      <label className="label">
        Email
        <input
          className="input"
          type="email"
          {...register("email", {
            required: "Email is required",
            pattern: { value: /\S+@\S+\.\S+/, message: "Invalid email" },
          })}
          placeholder="jane@example.com"
        />
        {errors.email && <span className="error">{errors.email.message}</span>}
      </label>

      <label className="label">
        Username
        <input
          className="input"
          {...register("username", {
            required: "Username is required",
            minLength: { value: 3, message: "Min 3 characters" },
          })}
          placeholder="janedoe"
        />
        {errors.username && (
          <span className="error">{errors.username.message}</span>
        )}
      </label>

      <button className="btn" type="submit" disabled={isSubmitting}>
        {isSubmitting ? "Adding…" : "Add User"}
      </button>
    </form>
  );
}
