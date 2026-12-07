import { createClient } from "npm:@supabase/supabase-js@2.95.0";
import schema from "./methodology-survey.json" with { type: "json" };

const allowedOrigins = new Set([
  "https://alisiatkc.github.io",
  "http://localhost:3000",
  "http://127.0.0.1:3000",
]);

const baseHeaders = {
  "Access-Control-Allow-Headers": "authorization, x-client-info, apikey, content-type",
  "Access-Control-Allow-Methods": "POST, OPTIONS",
  "Content-Type": "application/json; charset=utf-8",
};

function headers(req: Request) {
  const origin = req.headers.get("origin");
  return {
    ...baseHeaders,
    "Access-Control-Allow-Origin": origin && allowedOrigins.has(origin) ? origin : "https://alisiatkc.github.io",
    "Vary": "Origin",
  };
}

function response(req: Request, body: unknown, status = 200) {
  return new Response(JSON.stringify(body), { status, headers: headers(req) });
}

function questionList(stage: "T0" | "T1") {
  return schema.stages[stage].sections.flatMap((section) => section.questions);
}

function visible(question: Record<string, any>, answers: Record<string, unknown>) {
  if (question.hideWhen && answers[question.hideWhen.question] === question.hideWhen.equals) return false;
  if (question.showWhen) {
    const value = answers[question.showWhen.question];
    return question.showWhen.includes.some((item: string) =>
      Array.isArray(value) ? value.includes(item) : value === item,
    );
  }
  return true;
}

function validateSurvey(input: Record<string, any>) {
  if (!input || typeof input !== "object" || Array.isArray(input)) throw new Error("Неверный формат анкеты");
  if (input.instrumentVersion !== "4.1" || !["T0", "T1"].includes(input.stage)) throw new Error("Неверная версия или этап");
  if (input.consentConfirmed !== true) throw new Error("Необходимо согласие на участие");
  if (typeof input.participantCode !== "string") throw new Error("Неверный код участника");
  const code = input.participantCode.trim().toUpperCase();
  if ((code || input.stage === "T0") && !/^[A-Z0-9]{6}$/.test(code)) throw new Error("Код: 6 латинских букв или цифр");
  if (typeof input.submissionId !== "string" || !/^[0-9a-f-]{36}$/i.test(input.submissionId)) throw new Error("Неверный номер отправки");
  if (!input.answers || typeof input.answers !== "object" || Array.isArray(input.answers)) throw new Error("Неверный формат ответов");
  if (JSON.stringify(input.answers).length > 50000) throw new Error("Слишком большой объём ответов");

  const questions = questionList(input.stage);
  if (Object.keys(input.answers).some((key) => !questions.some((question) => question.id === key))) throw new Error("Неизвестный вопрос");
  const answers: Record<string, unknown> = {};
  for (const question of questions) {
    const value = input.answers[question.id];
    if (visible(question, input.answers) && question.required && (value === undefined || value === "" || (Array.isArray(value) && !value.length))) throw new Error(`Обязательный вопрос: ${question.id}`);
    if (!visible(question, input.answers) || value === undefined || value === "" || (Array.isArray(value) && !value.length)) continue;
    if (question.kind === "single") {
      if (typeof value !== "string" || !question.options.some((option) => option.value === value)) throw new Error(`Неверный ответ: ${question.id}`);
    } else if (question.kind === "multiple") {
      if (!Array.isArray(value) || value.some((item) => typeof item !== "string" || !question.options.some((option) => option.value === item)) || new Set(value).size !== value.length || value.length > (question.maxChoices || question.options.length) || (value.length > 1 && (question.exclusive || []).some((item) => value.includes(item)))) throw new Error(`Проверьте выбор: ${question.id}`);
    } else if (question.kind === "number") {
      if (typeof value !== "number" || !Number.isInteger(value) || value < question.min || value > question.max) throw new Error(`Число вне диапазона: ${question.id}`);
    } else if (question.kind === "date") {
      if (typeof value !== "string" || !/^\d{4}-\d{2}-\d{2}$/.test(value) || !Number.isFinite(Date.parse(value))) throw new Error(`Неверная дата: ${question.id}`);
    } else if (typeof value !== "string" || value.length > (question.maxLength || 1000)) {
      throw new Error(`Слишком длинный ответ: ${question.id}`);
    }
    answers[question.id] = typeof value === "string" ? value.trim() : value;
  }
  return { ...input, participantCode: code, answers };
}

async function digest(value: string) {
  const bytes = await crypto.subtle.digest("SHA-256", new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

async function hmac(secret: string, value: string) {
  const key = await crypto.subtle.importKey("raw", new TextEncoder().encode(secret), { name: "HMAC", hash: "SHA-256" }, false, ["sign"]);
  const bytes = await crypto.subtle.sign("HMAC", key, new TextEncoder().encode(value));
  return Array.from(new Uint8Array(bytes), (byte) => byte.toString(16).padStart(2, "0")).join("");
}

Deno.serve(async (req) => {
  const origin = req.headers.get("origin");
  if (origin && !allowedOrigins.has(origin)) return response(req, { error: "Недопустимый источник запроса" }, 403);
  if (req.method === "OPTIONS") return new Response("ok", { headers: headers(req) });
  if (req.method !== "POST") return response(req, { error: "Метод не поддерживается" }, 405);
  if (Number(req.headers.get("content-length") || 0) > 100000) return response(req, { error: "Слишком большой запрос" }, 413);

  const supabase = createClient(
    Deno.env.get("SUPABASE_URL") || "",
    Deno.env.get("SUPABASE_SERVICE_ROLE_KEY") || "",
    { auth: { persistSession: false } },
  );

  try {
    const action = new URL(req.url).searchParams.get("action");
    const body = await req.json();

    if (action === "submitHypothesisSurvey") {
      const survey = validateSurvey(body.survey);
      const { data: config, error: configError } = await supabase.from("research_config").select("value").eq("key", "participant_hmac_secret").single();
      if (configError || !config?.value) throw new Error("Хранилище исследования не настроено");
      const participantId = survey.participantCode
        ? await hmac(config.value, `kvant-methodology-v4\0${survey.participantCode}`)
        : `unpaired:${survey.submissionId}`;
      const stored = {
        id: survey.submissionId,
        instrument_version: survey.instrumentVersion,
        stage: survey.stage,
        participant_id: participantId,
        consent_confirmed: true,
        answers: survey.answers,
        payload_hash: await digest(JSON.stringify({ stage: survey.stage, participantId, answers: survey.answers })),
      };
      const { data: existing } = await supabase.from("research_surveys").select("payload_hash").eq("id", stored.id).maybeSingle();
      if (existing) {
        if (existing.payload_hash !== stored.payload_hash) return response(req, { error: "Эта отправка уже сохранена с другими ответами" }, 409);
        return response(req, { id: stored.id });
      }
      const { error } = await supabase.from("research_surveys").insert(stored);
      if (error) throw error;
      return response(req, { id: stored.id });
    }

    if (action === "saveDemoProgress") {
      if (typeof body.submissionId !== "string" || !/^[0-9a-f-]{36}$/i.test(body.submissionId)) throw new Error("Неверный номер входной анкеты");
      if (!body.state || typeof body.state !== "object" || Array.isArray(body.state) || JSON.stringify(body.state).length > 20000) throw new Error("Неверный формат учебных действий");
      const { data: survey, error: surveyError } = await supabase.from("research_surveys").select("participant_id,stage").eq("id", body.submissionId).single();
      if (surveyError || survey?.stage !== "T0") throw new Error("Сначала отправьте входную анкету");
      const row = {
        submission_id: body.submissionId,
        participant_id: survey.participant_id,
        state: body.state,
        completed: body.completed === true,
        updated_at: new Date().toISOString(),
      };
      const { error } = await supabase.from("demo_interactions").upsert(row, { onConflict: "submission_id" });
      if (error) throw error;
      return response(req, { saved: true });
    }

    return response(req, { error: "Неизвестное действие" }, 404);
  } catch (error) {
    return response(req, { error: error instanceof Error ? error.message : "Не удалось сохранить данные" }, 400);
  }
});
