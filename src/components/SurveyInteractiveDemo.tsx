"use client";

import { useMemo, useState } from "react";
import {
  ArrowRight,
  BookOpen,
  Check,
  ClipboardList,
  Presentation,
  FolderSearch,
  Lightbulb,
  MessageSquareText,
  Sparkles,
} from "lucide-react";

type Props = {
  storageKey: string;
};

const projects = [
  {
    id: "nature",
    title: "Интерактивный комплект «Наблюдаем природу»",
    note: "Команда прошлого потока советует сначала проверить сценарий с небольшой группой школьников.",
  },
  {
    id: "city",
    title: "Учебный макет безопасного города",
    note: "Авторы сохранили перечень материалов и рекомендации по работе с макетом.",
  },
];

const resources = [
  {
    title: "Подготовка изображения для макета",
    fragment: "Раздел 3 · формулировка запроса и доработка результата",
    keywords: ["изображ", "картин", "макет", "запрос", "референс"],
  },
  {
    title: "Пользовательская история проектного продукта",
    fragment: "Раздел 2 · пользователь, потребность и ожидаемый результат",
    keywords: ["пользоват", "истори", "аудитор", "потребност"],
  },
  {
    title: "Планирование первого спринта",
    fragment: "Раздел 1 · результат, задачи и распределение ответственности",
    keywords: ["спринт", "задач", "срок", "план"],
  },
];

export default function SurveyInteractiveDemo({ storageKey }: Props) {
  const [step, setStep] = useState(0);
  const [project, setProject] = useState("");
  const [problem, setProblem] = useState("");
  const [userStory, setUserStory] = useState("");
  const [reference, setReference] = useState("");
  const [slidesBuilt, setSlidesBuilt] = useState(false);
  const [task, setTask] = useState("");
  const [query, setQuery] = useState("");
  const [resource, setResource] = useState("");
  const [recommendation, setRecommendation] = useState<"" | "accepted" | "later" | "rejected">("");
  const [review, setReview] = useState("");
  const [complete, setComplete] = useState(() => {
    if (typeof window === "undefined") return false;
    return localStorage.getItem(storageKey) === "complete";
  });

  const result = useMemo(() => {
    const normalized = query.trim().toLowerCase();
    if (!normalized) return null;
    return (
      resources.find((item) =>
        item.keywords.some((word) => normalized.includes(word)),
      ) ?? resources[0]
    );
  }, [query]);

  const ready = [
    Boolean(project),
    problem.trim().length >= 15 && userStory.trim().length >= 15 && Boolean(reference),
    slidesBuilt,
    task.trim().length >= 8,
    Boolean(resource),
    Boolean(recommendation),
    review.trim().length >= 20,
  ][step];

  const next = () => {
    if (!ready) return;
    if (step < 6) setStep((value) => value + 1);
    else {
      localStorage.setItem(storageKey, "complete");
      setComplete(true);
    }
  };

  if (complete) {
    return (
      <section className="rounded-[1.5rem] border border-emerald-200 bg-emerald-50 p-6 sm:p-8">
        <div className="flex items-start gap-4">
          <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-full bg-emerald-600 text-white">
            <Check className="h-5 w-5" />
          </span>
          <div>
            <h2 className="text-2xl font-semibold">Знакомство со средой завершено</h2>
            <p className="mt-2 leading-relaxed text-kv-text">
              Вы прошли учебный сценарий. Во время практики эти же действия будут выполняться уже с данными вашей команды и реального проекта.
            </p>
            <p className="mt-3 text-sm text-kv-muted">
              Сохраните личный код из входной анкеты: он понадобится для итогового измерения T1 после практики.
            </p>
          </div>
        </div>
      </section>
    );
  }

  const screens = [
    <div key="projects">
      <h3 className="text-xl font-semibold">1. Изучите опыт предыдущего потока</h3>
      <p className="mt-2 text-kv-text">Выберите проект, опыт которого может пригодиться новой команде.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {projects.map((item) => (
          <button
            type="button"
            key={item.id}
            onClick={() => setProject(item.id)}
            className={`rounded-xl border p-4 text-left transition-colors ${project === item.id ? "border-kv-blue bg-blue-50" : "border-kv-border bg-white hover:border-kv-blue"}`}
          >
            <BookOpen className="h-5 w-5 text-kv-blue" />
            <strong className="mt-3 block">{item.title}</strong>
            <span className="mt-2 block text-sm leading-relaxed text-kv-muted">{item.note}</span>
          </button>
        ))}
      </div>
    </div>,
    <div key="passport">
      <h3 className="text-xl font-semibold">2. Дополните фрагмент паспорта</h3>
      <p className="mt-2 text-kv-text">Используйте учебный замысел: интерактивный комплект для изучения природных явлений.</p>
      <label className="mt-5 block text-sm font-medium">Проблема</label>
      <textarea className="input-kv mt-2 min-h-20" value={problem} onChange={(e) => setProblem(e.target.value)} placeholder="Какую трудность школьников решает проект?" />
      <label className="mt-4 block text-sm font-medium">Пользовательская история</label>
      <textarea className="input-kv mt-2 min-h-20" value={userStory} onChange={(e) => setUserStory(e.target.value)} placeholder="Как ученик…, я хочу…, чтобы…" />
      <p className="mt-4 text-sm font-medium">Референс</p>
      <div className="mt-2 flex flex-wrap gap-2">
        {["Набор карточек", "Интерактивный макет", "Цифровая иллюстрация"].map((item) => (
          <button type="button" key={item} onClick={() => setReference(item)} className={`rounded-full border px-4 py-2 text-sm ${reference === item ? "border-kv-blue bg-kv-blue text-white" : "border-kv-border bg-white"}`}>{item}</button>
        ))}
      </div>
    </div>,
    <div key="slides">
      <h3 className="text-xl font-semibold">3. Соберите презентацию идеи</h3>
      <p className="mt-2 text-kv-text">Среда переносит сведения из паспорта в структуру для очного обсуждения.</p>
      <div className="mt-5 rounded-xl border border-kv-border bg-white p-5">
        <div className="flex items-center gap-3"><Presentation className="h-6 w-6 text-kv-blue" /><strong>Будет создано 6 учебных слайдов</strong></div>
        <ol className="mt-4 grid gap-2 text-sm text-kv-text sm:grid-cols-2">
          <li>1. Название и команда</li><li>2. Проблема</li><li>3. Пользователь</li><li>4. Решение</li><li>5. Референсы</li><li>6. Вопросы к кураторам</li>
        </ol>
        <button type="button" className="btn-blue mt-5" onClick={() => setSlidesBuilt(true)}>{slidesBuilt ? "Черновик собран" : "Собрать черновик"}</button>
      </div>
    </div>,
    <div key="task">
      <h3 className="text-xl font-semibold">4. Создайте первую задачу</h3>
      <p className="mt-2 text-kv-text">Сформулируйте действие, которое приблизит команду к результату.</p>
      <label className="mt-5 block text-sm font-medium">Задача первого спринта</label>
      <input className="input-kv mt-2" value={task} onChange={(e) => setTask(e.target.value)} placeholder="Например: подготовить три варианта сценария" />
      {task.trim().length >= 8 && <div className="mt-4 flex items-center gap-3 rounded-xl border border-kv-border bg-white p-4"><ClipboardList className="h-5 w-5 text-kv-blue" /><span>{task}</span><span className="ml-auto text-xs text-kv-muted">Запланировано</span></div>}
    </div>,
    <div key="resource">
      <h3 className="text-xl font-semibold">5. Найдите ресурс по своей задаче</h3>
      <p className="mt-2 text-kv-text">Поиск работает по названиям, описаниям и содержанию учебных материалов.</p>
      <div className="relative mt-5"><FolderSearch className="absolute left-4 top-1/2 h-5 w-5 -translate-y-1/2 text-kv-muted" /><input className="input-kv pl-12" value={query} onChange={(e) => { setQuery(e.target.value); setResource(""); }} placeholder="Например: как отрисовать изображение по запросу" /></div>
      {result && <button type="button" onClick={() => setResource(result.title)} className={`mt-4 w-full rounded-xl border p-4 text-left ${resource ? "border-kv-blue bg-blue-50" : "border-kv-border bg-white"}`}><strong>{result.title}</strong><span className="mt-1 block text-sm text-kv-muted">{result.fragment}</span><span className="mt-3 inline-flex items-center gap-2 text-sm font-medium text-kv-blue">{resource ? <><Check className="h-4 w-4" /> Прикреплено к задаче</> : <>Открыть и прикрепить <ArrowRight className="h-4 w-4" /></>}</span></button>}
    </div>,
    <div key="recommendation">
      <h3 className="text-xl font-semibold">6. Оцените персональную рекомендацию</h3>
      <p className="mt-2 text-kv-text">Рекомендация объясняет, почему материал связан с содержанием проекта.</p>
      <div className="mt-5 rounded-xl border border-violet-200 bg-violet-50 p-5"><div className="flex items-center gap-3"><Sparkles className="h-5 w-5 text-violet-700" /><strong>Возможно, вам пригодится</strong></div><p className="mt-3 text-sm leading-relaxed">В паспорте выбран интерактивный комплект, а в задаче используется визуальный материал. Посмотрите инструкцию по подготовке изображения для печати.</p></div>
      <div className="mt-4 flex flex-wrap gap-2">{[["accepted", "Использовать"], ["later", "Сохранить на потом"], ["rejected", "Не подходит"]].map(([value, label]) => <button type="button" key={value} onClick={() => setRecommendation(value as typeof recommendation)} className={`rounded-full border px-4 py-2 text-sm ${recommendation === value ? "border-kv-blue bg-kv-blue text-white" : "border-kv-border bg-white"}`}>{label}</button>)}</div>
    </div>,
    <div key="review">
      <h3 className="text-xl font-semibold">7. Оставьте содержательную рекомендацию</h3>
      <p className="mt-2 text-kv-text">Комментарий относится к проектному решению, а не к личности автора.</p>
      <div className="mt-5 rounded-xl border border-kv-border bg-white p-4"><div className="flex items-center gap-3"><Lightbulb className="h-5 w-5 text-kv-blue" /><strong>Проект другой команды: «Безопасный город»</strong></div><p className="mt-2 text-sm text-kv-muted">Команда предлагает использовать макет при изучении правил дорожного движения.</p></div>
      <label className="mt-4 block text-sm font-medium">Что можно уточнить или улучшить?</label>
      <textarea className="input-kv mt-2 min-h-24" value={review} onChange={(e) => setReview(e.target.value)} placeholder="Сформулируйте конкретный вопрос или предложение" />
    </div>,
  ];

  return (
    <section className="rounded-[1.5rem] border border-kv-border bg-white p-5 sm:p-8">
      <div className="mb-6 flex items-start gap-4">
        <span className="flex h-11 w-11 shrink-0 items-center justify-center rounded-xl bg-kv-light text-kv-blue"><MessageSquareText className="h-5 w-5" /></span>
        <div><p className="text-sm font-medium text-kv-blue">Интерактивное знакомство</p><h2 className="text-2xl font-semibold">Попробуйте основные действия</h2><p className="mt-2 text-sm text-kv-muted">Учебные данные не попадут в реальные проекты.</p></div>
      </div>
      <div className="mb-7 h-2 overflow-hidden rounded-full bg-kv-light"><div className="h-full bg-kv-blue transition-[width]" style={{ width: `${((step + 1) / 7) * 100}%` }} /></div>
      {screens[step]}
      <div className="mt-8 flex items-center justify-between gap-4 border-t border-kv-border pt-5">
        <button type="button" disabled={step === 0} onClick={() => setStep((value) => value - 1)} className="text-sm text-kv-muted disabled:opacity-30">Назад</button>
        <span className="text-sm text-kv-muted">{step + 1} из 7</span>
        <button type="button" disabled={!ready} onClick={next} className="btn-blue disabled:cursor-not-allowed disabled:opacity-40">{step === 6 ? "Завершить" : "Продолжить"}</button>
      </div>
    </section>
  );
}
