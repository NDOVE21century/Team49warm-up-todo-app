import Link from "next/link";
import { login } from "./actions";

export const metadata = { title: "Log in — Warm Up" };

export default async function LoginPage({
  searchParams,
}: {
  searchParams: Promise<{ error?: string }>;
}) {
  const { error } = await searchParams;

  return (
    <main className="auth-page">
      <Link className="brand auth-brand" href="/">
        <span className="brand-mark">w</span>
        <span>warm up</span>
      </Link>
      <section className="auth-card">
        <p className="eyebrow">WELCOME TO ATFTEAM49, WE LOVE YOU KUDOS!</p>
        <h1> We have things to do Together.</h1>
        <p className="auth-description">Log in and pick up where you left off.</p>
        <form action={login} className="auth-form">
          <label htmlFor="email">Email</label>
          <input id="email" name="email" type="email" required />
          <label htmlFor="password">Password</label>
          <input id="password" name="password" type="password" required />
          {error && <p className="form-message error" role="alert">{error}</p>}
          <button className="button primary full-width" type="submit">Log in</button>
        </form>
        <p className="auth-switch">
          New to Warm Up? <Link href="/signup">Create an account</Link>
        </p>
      </section>
      <p className="auth-caption">A little progressive learning goes a long way.</p>
    </main>
  );
}
