import React, { useState } from "react";
import { FiAlertCircle, FiArrowLeft, FiEye, FiEyeOff } from "react-icons/fi";
import { Link } from "react-router-dom";

export function AuthField({ label, name, type = "text", icon: Icon, formik, ...props }) {
  const [visible, setVisible] = useState(false);
  const isPassword = type === "password";
  const error = formik.touched[name] && formik.errors[name];

  return (
    <div className="auth-field">
      <label htmlFor={name}>{label}</label>
      <div className={`auth-control${error ? " has-error" : ""}`}>
        <Icon className="auth-control-icon" size={18} />
        <input
          id={name}
          name={name}
          type={isPassword && visible ? "text" : type}
          value={formik.values[name]}
          onChange={formik.handleChange}
          onBlur={formik.handleBlur}
          aria-invalid={Boolean(error)}
          aria-describedby={error ? `${name}-error` : undefined}
          {...props}
        />
        {isPassword && (
          <button
            type="button"
            className="auth-toggle"
            onClick={() => setVisible((v) => !v)}
            aria-label={visible ? "Hide password" : "Show password"}
          >
            {visible ? <FiEye size={18} /> : <FiEyeOff size={18} />}
          </button>
        )}
      </div>
      {error && (
        <p className="auth-error" id={`${name}-error`}>
          <FiAlertCircle size={14} /> {error}
        </p>
      )}
    </div>
  );
}

export function AuthHeader({ icon: Icon, title, children }) {
  return (
    <header className="auth-header">
      {Icon && (
        <span className="auth-header-icon">
          <Icon size={24} />
        </span>
      )}
      <h1>{title}</h1>
      <p>{children}</p>
    </header>
  );
}

export function AuthSubmit({ loading, loadingText, children }) {
  return (
    <button type="submit" className="auth-submit" disabled={loading}>
      {loading && <span className="auth-spinner" />}
      {loading ? loadingText : children}
    </button>
  );
}

export function BackToLogin() {
  return (
    <Link to={import.meta.env.BASE_URL} className="auth-back">
      <FiArrowLeft size={16} /> Back to login
    </Link>
  );
}
