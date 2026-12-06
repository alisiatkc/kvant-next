"use client";

import { FormEvent, useEffect, useState } from "react";
import Link from "next/link";
import { LockKeyhole, LogIn } from "lucide-react";
import Header from "@/components/Header";
import Footer from "@/components/Footer";
import SurveyInteractiveDemo from "@/components/SurveyInteractiveDemo";

const TRIAL_LOGIN = "trial-team";
const TRIAL_PASSWORD = "practice2026";

export default function TrialPage() {
  const [submissionId, setSubmissionId] = useState("");
  const [login, setLogin] = useState("");
  const [password, setPassword] = useState("");
  const [authorized, setAuthorized] = useState(false);
  const [error, setError] = useState("");

  useEffect(() => {
    const params = new URLSearchParams(window.location.search);
    const submission = params.get("submission") || "unpaired-trial";
    setSubmissionId(submission);
    setAuthorized(sessionStorage.getItem("kvant_trial_access") === "granted");
  }, []);

  function signIn(event: FormEvent) {
    event.preventDefault();
    if (login.trim() !== TRIAL_LOGIN || password !== TRIAL_PASSWORD) {
      setError("Проверьте логин и пароль из сообщения после T0.");
      return;
    }
    sessionStorage.setItem("kvant_trial_access", "granted");
    setAuthorized(true);
    setError("");
  }

  return (
    <>
      <Header />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:py-14">
        <Link href="/survey?stage=T0" className="text-sm text-kv-blue underline">Вернуться к анкете</Link>
        <div className="mb-8 mt-6 max-w-3xl">
          <p className="text-sm font-medium text-kv-blue">Учебный контур</p>
          <h1 className="mt-2 text-[clamp(2rem,5vw,3.2rem)] font-semibold tracking-tight">Знакомство с проектной средой</h1>
          <p className="mt-3 leading-relaxed text-kv-text">
            Здесь можно открыть проекты прошлых потоков, заполнить фрагмент паспорта, собрать презентацию идеи, создать задачу, найти ресурс и оставить рекомендацию другой команде.
          </p>
        </div>

        {!authorized ? (
          <form onSubmit={signIn} className="max-w-lg rounded-[1.5rem] border border-kv-border bg-white p-6 shadow-card sm:p-8">
            <span className="flex h-11 w-11 items-center justify-center rounded-xl bg-kv-light text-kv-blue"><LockKeyhole className="h-5 w-5" /></span>
            <h2 className="mt-5 text-2xl font-semibold">Вход в учебную среду</h2>
            <p className="mt-2 text-sm leading-relaxed text-kv-muted">Используйте данные, показанные после отправки T0. Это не логин вашей проектной команды.</p>
            <label className="mt-6 block text-sm font-medium" htmlFor="trial-login">Логин</label>
            <input id="trial-login" className="input-kv mt-2" value={login} onChange={(event) => setLogin(event.target.value)} autoComplete="username" />
            <label className="mt-4 block text-sm font-medium" htmlFor="trial-password">Пароль</label>
            <input id="trial-password" type="password" className="input-kv mt-2" value={password} onChange={(event) => setPassword(event.target.value)} autoComplete="current-password" />
            {error && <p role="alert" className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-800">{error}</p>}
            <button type="submit" className="btn-blue mt-6"><LogIn className="h-4 w-4" /> Войти</button>
          </form>
        ) : submissionId ? (
          <SurveyInteractiveDemo submissionId={submissionId} />
        ) : (
          <p>Подготавливаем учебную среду…</p>
        )}
      </main>
      <Footer />
    </>
  );
}
