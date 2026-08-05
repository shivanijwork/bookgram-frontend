import { useState } from "react";
import Link from "next/link";
import { FiEye, FiEyeOff } from "react-icons/fi";

const initialFields = { name: "", email: "", phone: "", password: "", confirmPassword: "" };

export default function AuthForm({ mode, onSubmit }) {
  const isSignup = mode === "signup";
  const [fields, setFields] = useState(initialFields);
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [showPassword, setShowPassword] = useState(false);

  const validate = () => {
    const next = {};
    if (isSignup && !fields.name.trim()) next.name = "Name is required";
    if (!/^\S+@\S+\.\S+$/.test(fields.email)) next.email = "Enter a valid email address";
    if (isSignup && fields.phone && !/^\d{10}$/.test(fields.phone)) next.phone = "Use exactly 10 digits";
    if (fields.password.length < 8) next.password = "Password must be at least 8 characters";
    if (isSignup && fields.password !== fields.confirmPassword) next.confirmPassword = "Passwords do not match";
    setErrors(next);
    return Object.keys(next).length === 0;
  };

  const handleSubmit = async (event) => {
    event.preventDefault();
    setFormError("");
    if (!validate()) return;
    setSubmitting(true);
    try {
      const payload = isSignup
        ? { name: fields.name, email: fields.email, phone: fields.phone || undefined, password: fields.password }
        : { email: fields.email, password: fields.password };
      await onSubmit(payload);
    } catch (error) {
      const fieldErrors = Object.fromEntries((error.errors || []).map((item) => [item.field, item.message]));
      setErrors(fieldErrors);
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const field = (name, label, type = "text", options = {}) => (
    <label className="vintage-field" htmlFor={name}>
      <span>{label}</span>
      <input
        id={name}
        name={name}
        type={type}
        value={fields[name]}
        autoComplete={options.autoComplete}
        inputMode={options.inputMode}
        onChange={(event) => setFields((current) => ({ ...current, [name]: event.target.value }))}
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
      />
      {errors[name] && <small id={`${name}-error`}>{errors[name]}</small>}
    </label>
  );

  return (
    <div className="auth-cabinet">
      <div className="auth-cabinet__crest">✦</div>
      <div className="auth-heading">
        <p>{isSignup ? "A home for your inner nerd" : "The nerd nook remembers you"}</p>
        <h1>{isSignup ? "Receive a Library Card" : "Welcome Back"}</h1>
        <span>{isSignup ? "Give the nerd in you a room of its own." : "Your inner nerd left a lamp on. Come back in."}</span>
      </div>

      <form className="auth-form" onSubmit={handleSubmit} noValidate>
        {isSignup && field("name", "Name", "text", { autoComplete: "name" })}
        {field("email", "Email", "email", { autoComplete: "email" })}
        {isSignup && field("phone", "Phone (optional)", "tel", { autoComplete: "tel", inputMode: "numeric" })}
        <label className="vintage-field" htmlFor="password">
          <span>Password</span>
          <div className="password-wrap">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={fields.password}
              autoComplete={isSignup ? "new-password" : "current-password"}
              onChange={(event) => setFields((current) => ({ ...current, password: event.target.value }))}
              aria-invalid={Boolean(errors.password)}
            />
            <button type="button" onClick={() => setShowPassword((value) => !value)} aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {errors.password && <small>{errors.password}</small>}
        </label>
        {isSignup && field("confirmPassword", "Confirm password", showPassword ? "text" : "password", { autoComplete: "new-password" })}

        {formError && <div className="vintage-form-error" role="alert">{formError}</div>}
        <button className="vintage-primary" disabled={submitting} type="submit">
          {submitting ? "Please wait..." : isSignup ? "Join the nerd nook" : "Enter the nerd nook"}
        </button>
      </form>

      <p className="auth-switch">
        {isSignup ? "Already part of the nerd nook?" : "A book nerd without a library?"}{" "}
        <Link href={isSignup ? "/login" : "/signup"}>
          {isSignup ? "Come back in" : "Build my nerd nook"}
        </Link>
      </p>
    </div>
  );
}
