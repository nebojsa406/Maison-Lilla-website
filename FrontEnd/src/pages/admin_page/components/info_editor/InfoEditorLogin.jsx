import styles from "./InfoEditor.module.css";

export default function InfoEditorLogin({
  email,
  password,
  authError,
  authLoading,
  onEmailChange,
  onPasswordChange,
  onSubmit,
}) {
  return (
    <div className={styles.editor}>
      <header className={styles.editor_header}>
        <p>ADMINISTRATION</p>
        <h1>Admin sign in</h1>
        <span>
          Sign in with an administrator account to edit business information.
        </span>
      </header>
      <form className={styles.login_form} onSubmit={onSubmit}>
        <label>
          Email
          <input
            className={styles.info_input}
            type="email"
            autoComplete="username"
            required
            value={email}
            onChange={(event) => onEmailChange(event.target.value)}
          />
        </label>
        <label>
          Password
          <input
            className={styles.info_input}
            type="password"
            autoComplete="current-password"
            required
            value={password}
            onChange={(event) => onPasswordChange(event.target.value)}
          />
        </label>
        {authError && <p role="alert">{authError}</p>}
        <button
          type="submit"
          className={styles.save_button}
          disabled={authLoading}
        >
          {authLoading ? "Signing in..." : "Sign in"}
        </button>
      </form>
    </div>
  );
}
