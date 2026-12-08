import { useState } from "react";
import Link from "next/link";
import { FiEye, FiEyeOff } from "react-icons/fi";
import { Logo } from "@/components/common/AppShell";
import Quote from "@/components/common/Quote";
import Note from "@/components/common/Note";

export default function AuthForm({ mode, onSubmit }) {
  const isSignup = mode === "signup";
  const [fields, setFields] = useState({ name: "", email: "", password: "" });
  const [errors, setErrors] = useState({});
  const [formError, setFormError] = useState("");
  const [submitting, setSubmitting] = useState(false);
  const [show, setShow] = useState(false);

  const validate = () => {
    const next = {};
    if (isSignup && !fields.name.trim()) next.name = "What should we call you?";
    if (!/^\S+@\S+\.\S+$/.test(fields.email)) next.email = "Enter a valid email";
    if (fields.password.length < 8) next.password = "At least 8 characters";
    setErrors(next);
    return !Object.keys(next).length;
  };

  const submit = async (e) => {
    e.preventDefault();
    setFormError("");
    if (!validate()) return;
    setSubmitting(true);
    try {
      await onSubmit(isSignup ? fields : { email: fields.email, password: fields.password });
    } catch (error) {
      setErrors(Object.fromEntries((error.errors || []).map((i) => [i.field, i.message])));
      setFormError(error.message);
    } finally {
      setSubmitting(false);
    }
  };

  const set = (k) => (e) => setFields((f) => ({ ...f, [k]: e.target.value }));

  return (
    <section className="auth">
      <form className="auth-card" onSubmit={submit} noValidate>
        <Logo />
        <h1>{isSignup ? <>Start your <em className="serif" style={{ color: "var(--peach)" }}>shelf</em></> : "Welcome back"}</h1>
        <Note seed={isSignup ? 13 : 14} />
        <p className="muted">{isSignup ? "Track every book, keep a reading streak, and finally have a bookshelf that fits in your pocket." : "Your books missed you."}</p>
        {isSignup && (
          <label className="field">Name<input value={fields.name} onChange={set("name")} autoComplete="name" />{errors.name && <small>{errors.name}</small>}</label>
        )}
        <label className="field">Email<input type="email" value={fields.email} onChange={set("email")} autoComplete="email" />{errors.email && <small>{errors.email}</small>}</label>
        <label className="field">Password
          <div className="pw">
            <input type={show ? "text" : "password"} value={fields.password} onChange={set("password")} autoComplete={isSignup ? "new-password" : "current-password"} style={{ width: "100%" }} />
            <button type="button" onClick={() => setShow((v) => !v)} aria-label={show ? "Hide password" : "Show password"}>{show ? <FiEyeOff /> : <FiEye />}</button>
          </div>
          {errors.password && <small>{errors.password}</small>}
        </label>
        {formError && <div className="error-box" role="alert">{formError}</div>}
        <button className="btn btn-dark" disabled={submitting} type="submit">{submitting ? "One sec…" : isSignup ? "Create my shelf" : "Log in"}</button>
        <Quote offset={isSignup ? 6 : 7} className="auth-quote" />
        <p className="switch">{isSignup ? "Already have a shelf? " : "New here? "}<Link href={isSignup ? "/login" : "/signup"}>{isSignup ? "Log in" : "Create an account"}</Link></p>
      </form>
    </section>
  );
}
