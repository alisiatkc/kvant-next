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
  Map,
  MessageSquareText,
  Sparkles,
  Users,
} from "lucide-react";
import { saveDemoProgress } from "@/lib/methodology-survey";

type Props = {
  submissionId: string;
};

const projects = [
  {
    id: "nature",
    title: "Интерактивный комплект «Наблюдаем природу»",
    note: "Команда прошлого потока советует сначала проверить сценарий с небольшой группой школьников.",
    problem: "Школьникам трудно связать описание природного явления с наблюдаемым процессом.",
    audience: "Учащиеся 5–6 классов и учитель естественно-научных дисциплин.",
    result: "Комплект карточек, простых моделей и сценарий учебного занятия.",
    stage: "Завершён первый прототип, требуется апробация с учащимися.",
    resources: ["Цветная печать", "Материалы для макета", "Консультация учителя"],
    decisions: ["Отказались от сложной терминологии", "Добавили задания для работы в парах"],
    openQuestion: "Какие элементы комплекта помогают понять причинно-следственную связь?",
  },
  {
    id: "city",
    title: "Учебный макет безопасного города",
    note: "Авторы сохранили перечень материалов и рекомендации по работе с макетом.",
    problem: "Обсуждение правил дорожного движения часто остаётся оторванным от реальных ситуаций.",
    audience: "Учащиеся начальной школы и классный руководитель.",
    result: "Модульный макет улицы и набор сценариев для групповой работы.",
    stage: "Макет использован на одном занятии и передан для дальнейшей доработки.",
    resources: ["Лазерная резка", "Плоттер", "Методические материалы"],
    decisions: ["Сделали детали заменяемыми", "Увеличили размер дорожных знаков"],
    openQuestion: "Как фиксировать изменение решений школьников после обсуждения?",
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

export default function SurveyInteractiveDemo({ submissionId }: Props) {
  const [step, setStep] = useState(0);
  const [project, setProject] = useState("");
  const [viewedProject, setViewedProject] = useState("");
  const [problem, setProblem] = useState("");
  const [userStory, setUserStory] = useState("");
  const [reference, setReference] = useState("");
  const [slidesBuilt, setSlidesBuilt] = useState(false);
  const [task, setTask] = useState("");
  const [query, setQuery] = useState("");
  const [resource, setResource] = useState("");
  const [recommendation, setRecommendation] = useState<"" | "accepted" | "later" | "rejected">("");
  const [review, setReview] = useState("");
  const [saving, setSaving] = useState(false);
  const [saveError, setSaveError] = useState("");
  const storageKey = `kvant_t0_demo_${submissionId}`;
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
    true,
    Boolean(project),
    problem.trim().length >= 15 && userStory.trim().length >= 15 && Boolean(reference),
    slidesBuilt,
    task.trim().length >= 8,
    Boolean(resource),
    Boolean(recommendation),
    review.trim().length >= 20,
  ][step];

  const next = async () => {
    if (!ready) return;
    setSaving(true);
    setSaveError("");
    const finished = step === 7;
    try {
      await saveDemoProgress(
        submissionId,
        {
          lastCompletedStep: step,
          viewedProject,
          selectedProject: project,
          passport: { problem, userStory, reference },
          slidesBuilt,
          task,
          resourceQuery: query,
          selectedResource: resource,
          recommendationDecision: recommendation,
          peerReview: review,
        },
        finished,
      );
      if (!finished) setStep((value) => value + 1);
      else {
        localStorage.setItem(storageKey, "complete");
        setComplete(true);
      }
    } catch (error) {
      setSaveError(error instanceof Error ? error.message : "Не удалось сохранить учебное действие");
    } finally {
      setSaving(false);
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
            <h2 className="text-2xl font-semibold">Учебный маршрут завершён</h2>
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
    <div key="overview">
      <h3 className="text-xl font-semibold">Возможности проектной среды</h3>
      <p className="mt-2 text-kv-text">
        Среда сопровождает проект от первого замысла до передачи опыта следующему потоку. Сначала посмотрите общую карту, затем попробуйте ключевые действия.
      </p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {[
          [Map, "Преемственность", "Проекты прошлых потоков, связи между темами и возможность продолжить работу."],
          [Presentation, "Замысел и представление", "Паспорт проекта, референсы, версии и сборка презентации для очной встречи."],
          [ClipboardList, "Управление работой", "Задачи, роли, сроки, спринты, канбан-доска и временная шкала."],
          [FolderSearch, "Ресурсы", "Мастер-классы, инструкции, поиск по содержанию и подходящие фрагменты материалов."],
          [Sparkles, "Персональные рекомендации", "Материалы и опыт, подобранные по этапу, паспорту и текущей задаче."],
          [Users, "Взаимодействие", "Комментарии, вопросы, взаимооценивание и обмен опытом между командами."],
          [MessageSquareText, "Очная обратная связь", "Фиксация вопросов кураторов, решений встречи и последующих изменений."],
          [BookOpen, "Апробация и передача", "Результаты проверки продукта, доработка, архив и передача следующей команде."],
        ].map(([Icon, title, text]) => {
          const CapabilityIcon = Icon as typeof Map;
          return (
            <div key={String(title)} className="rounded-xl border border-kv-border bg-white p-4">
              <CapabilityIcon className="h-5 w-5 text-kv-blue" />
              <strong className="mt-3 block">{String(title)}</strong>
              <p className="mt-1 text-sm leading-relaxed text-kv-muted">{String(text)}</p>
            </div>
          );
        })}
      </div>
    </div>,
    <div key="projects">
      <h3 className="text-xl font-semibold">1. Изучите опыт предыдущего потока</h3>
      <p className="mt-2 text-kv-text">Сначала откройте проект и изучите его содержание. Затем решите, какой опыт стоит использовать.</p>
      <div className="mt-5 grid gap-3 sm:grid-cols-2">
        {projects.map((item) => (
          <article key={item.id} className={`rounded-xl border p-4 ${project === item.id ? "border-kv-blue bg-blue-50" : "border-kv-border bg-white"}`}>
            <BookOpen className="h-5 w-5 text-kv-blue" />
            <strong className="mt-3 block">{item.title}</strong>
            <p className="mt-2 text-sm leading-relaxed text-kv-muted">{item.note}</p>
            <button type="button" onClick={() => setViewedProject(item.id)} className="mt-4 inline-flex items-center gap-2 text-sm font-medium text-kv-blue">
              Открыть проект <ArrowRight className="h-4 w-4" />
            </button>
          </article>
        ))}
      </div>
      {viewedProject && (() => {
        const item = projects.find((entry) => entry.id === viewedProject)!;
        return (
          <div className="mt-5 rounded-xl border border-kv-blue bg-white p-5 sm:p-6">
            <div className="flex flex-wrap items-start justify-between gap-3">
              <div><p className="text-xs font-medium text-kv-blue">Карточка проекта предыдущего потока</p><h4 className="mt-1 text-lg font-semibold">{item.title}</h4></div>
              {project === item.id && <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-medium text-emerald-700">Опыт выбран</span>}
            </div>
            <dl className="mt-5 grid gap-4 text-sm sm:grid-cols-2">
              <div><dt className="font-medium">Проблема</dt><dd className="mt-1 leading-relaxed text-kv-muted">{item.problem}</dd></div>
              <div><dt className="font-medium">Пользователи</dt><dd className="mt-1 leading-relaxed text-kv-muted">{item.audience}</dd></div>
              <div><dt className="font-medium">Проектный результат</dt><dd className="mt-1 leading-relaxed text-kv-muted">{item.result}</dd></div>
              <div><dt className="font-medium">Состояние</dt><dd className="mt-1 leading-relaxed text-kv-muted">{item.stage}</dd></div>
              <div><dt className="font-medium">Использованные ресурсы</dt><dd className="mt-1 text-kv-muted">{item.resources.join(" · ")}</dd></div>
              <div><dt className="font-medium">Что изменила команда</dt><dd className="mt-1 text-kv-muted">{item.decisions.join(" · ")}</dd></div>
            </dl>
            <div className="mt-4 rounded-lg bg-kv-light p-4 text-sm"><strong>Открытый вопрос:</strong> {item.openQuestion}</div>
            <button type="button" className="btn-blue mt-5" onClick={() => setProject(item.id)}>{project === item.id ? "Опыт добавлен" : "Использовать опыт этого проекта"}</button>
          </div>
        );
      })()}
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
        <div><p className="text-sm font-medium text-kv-blue">Учебная проектная среда</p><h2 className="text-2xl font-semibold">Попробуйте основные действия</h2><p className="mt-2 text-sm text-kv-muted">Работайте в своём темпе. Учебные данные не попадут в реальные проекты.</p></div>
      </div>
      <div className="mb-7 h-2 overflow-hidden rounded-full bg-kv-light"><div className="h-full bg-kv-blue transition-[width]" style={{ width: `${((step + 1) / 8) * 100}%` }} /></div>
      {screens[step]}
      {saveError && <p role="alert" className="mt-5 rounded-xl bg-red-50 p-4 text-sm text-red-800">{saveError}. Проверьте соединение и повторите сохранение.</p>}
      <div className="mt-8 flex items-center justify-between gap-4 border-t border-kv-border pt-5">
        <button type="button" disabled={step === 0 || saving} onClick={() => setStep((value) => value - 1)} className="text-sm text-kv-muted disabled:opacity-30">Назад</button>
        <span className="text-sm text-kv-muted">{step + 1} из 8</span>
        <button type="button" disabled={!ready || saving} onClick={() => void next()} className="btn-blue disabled:cursor-not-allowed disabled:opacity-40">{saving ? "Сохраняем…" : step === 7 ? "Завершить" : "Продолжить"}</button>
      </div>
    </section>
  );
}
