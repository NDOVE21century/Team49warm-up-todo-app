import Link from "next/link";
import { AuthForm } from "../auth-form";

export const metadata = { title: "Log in — Warm Up" };

export default function LoginPage() {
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
        <AuthForm mode="login" />
      </section>
      <p className="auth-caption">A little progressive learning goes a long way.</p>
    </main>
  );
}
