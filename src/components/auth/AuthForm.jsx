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
    <label className="block" htmlFor={name}>
      <span className="mb-1.5 block text-sm font-medium text-[#4a2c24]">{label}</span>
      <input
        id={name}
        name={name}
        type={type}
        value={fields[name]}
        autoComplete={options.autoComplete}
        inputMode={options.inputMode}
        onChange={(event) => setFields((current) => ({ ...current, [name]: event.target.value }))}
        className="w-full rounded-lg border border-[#d7c0a5] bg-[#fffdf8] px-4 py-3 outline-none transition focus:border-[#99627A] focus:ring-2 focus:ring-[#99627A]/20"
        aria-invalid={Boolean(errors[name])}
        aria-describedby={errors[name] ? `${name}-error` : undefined}
      />
      {errors[name] && <span id={`${name}-error`} className="mt-1 block text-sm text-red-700">{errors[name]}</span>}
    </label>
  );

  return (
    <div className="mx-auto w-full max-w-md rounded-2xl border border-[#d7c0a5] bg-[#fffaf1] p-7 shadow-xl sm:p-9">
      <div className="mb-7 text-center">
        <p className="font-poppins text-xs uppercase tracking-[0.25em] text-[#99627A]">Your personal library</p>
        <h1 className="mt-2 text-4xl font-semibold text-[#4a2c24]">{isSignup ? "Create your account" : "Welcome back"}</h1>
        <p className="mt-2 font-poppins text-sm text-[#76584d]">{isSignup ? "Begin building a library that feels like yours." : "Step back into your collection."}</p>
      </div>

      <form className="space-y-4" onSubmit={handleSubmit} noValidate>
        {isSignup && field("name", "Name", "text", { autoComplete: "name" })}
        {field("email", "Email", "email", { autoComplete: "email" })}
        {isSignup && field("phone", "Phone (optional)", "tel", { autoComplete: "tel", inputMode: "numeric" })}
        <label className="block" htmlFor="password">
          <span className="mb-1.5 block text-sm font-medium text-[#4a2c24]">Password</span>
          <div className="relative">
            <input
              id="password"
              type={showPassword ? "text" : "password"}
              value={fields.password}
              autoComplete={isSignup ? "new-password" : "current-password"}
              onChange={(event) => setFields((current) => ({ ...current, password: event.target.value }))}
              className="w-full rounded-lg border border-[#d7c0a5] bg-[#fffdf8] px-4 py-3 pr-12 outline-none transition focus:border-[#99627A] focus:ring-2 focus:ring-[#99627A]/20"
              aria-invalid={Boolean(errors.password)}
            />
            <button type="button" onClick={() => setShowPassword((value) => !value)} className="absolute right-3 top-1/2 -translate-y-1/2 p-1 text-[#76584d]" aria-label={showPassword ? "Hide password" : "Show password"}>
              {showPassword ? <FiEyeOff /> : <FiEye />}
            </button>
          </div>
          {errors.password && <span className="mt-1 block text-sm text-red-700">{errors.password}</span>}
        </label>
        {isSignup && field("confirmPassword", "Confirm password", showPassword ? "text" : "password", { autoComplete: "new-password" })}

        {formError && <div className="rounded-lg border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-800" role="alert">{formError}</div>}
        <button className="button w-full disabled:cursor-not-allowed disabled:opacity-60" disabled={submitting} type="submit">
          {submitting ? "Please wait..." : isSignup ? "Create account" : "Log in"}
        </button>
      </form>

      <p className="mt-6 text-center font-poppins text-sm text-[#76584d]">
        {isSignup ? "Already have an account?" : "New to Bookgram?"}{" "}
        <Link className="font-semibold text-[#643843] underline-offset-4 hover:underline" href={isSignup ? "/login" : "/signup"}>
          {isSignup ? "Log in" : "Sign up"}
        </Link>
      </p>
    </div>
  );
}
