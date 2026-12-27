import { useEffect, useMemo, useState } from "react";
import { Link, useNavigate, useParams } from "react-router-dom";
import { QuestionNav } from "../components/QuestionNav";
import { QuestionRenderer } from "../components/QuestionRenderer";
import type { AnswerRecord, Question, TestSession } from "../domain/models";
import { useAppServices, useStudentProfiles } from "../state/AppServicesProvider";
import { useTestMode } from "../state/TestModeProvider";
import { isAmc, mockDeadline, isEnrichment, winterTask } from "../services/winter";

export function TestPage() {
  const { sessionId } = useParams();
  const navigate = useNavigate();
  const { contentRepository, sessionService } = useAppServices();
  const { activeProfile } = useStudentProfiles();
  const { setIsTestMode } = useTestMode();
  const [session, setSession] = useState<TestSession | null>(null);
  const [questions, setQuestions] = useState<Question[]>([]);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState("");
  const [support, setSupport] = useState<"independent" | "help" | undefined>();
  const [flaggedQuestionIds, setFlaggedQuestionIds] = useState<string[]>([]);

  useEffect(() => {
    setIsTestMode(true);
    return () => {
      setIsTestMode(false);
    };
  }, [setIsTestMode]);

  useEffect(() => {
    if (!sessionId) {
      return;
    }

    sessionService.getSession(sessionId).then(async (loadedSession) => {
      if (!loadedSession || (winterTask(loadedSession.testSetId) && loadedSession.status === "submitted")) {
        setSession(null);
        setQuestions([]);
        return;
      }

      setSession(loadedSession);
      const loadedQuestions = await Promise.all(
        loadedSession.questionIds.map((questionId) =>
          contentRepository.getQuestionById(questionId),
        ),
      );
      setQuestions(loadedQuestions.filter((question): question is Question => Boolean(question)));
    });
  }, [activeProfile?.studentId, contentRepository, sessionId, sessionService]);

  const deadline = mockDeadline(session);
  const [now, setNow] = useState(Date.now);
  useEffect(() => {
    if (!deadline) return;
    setNow(Date.now());
    const interval = setInterval(() => setNow(Date.now()), 500);
    return () => clearInterval(interval);
  }, [deadline]);
  const remaining = deadline ? Math.max(0, Math.ceil((deadline - now) / 1000)) : 0;
  const expired = Boolean(deadline && remaining === 0);
  const currentQuestion = useMemo(() => {
    if (!session) {
      return null;
    }

    return questions[session.currentQuestionIndex] ?? null;
  }, [questions, session]);

  const answeredIds = Object.keys(session?.answers ?? {}).filter((questionId) => {
    const response = session?.answers[questionId]?.response ?? "";
    return response.trim() !== "";
  });
  const unansweredIndexes = questions
    .map((question, index) => ({ question, index }))
    .filter(({ question }) => !answeredIds.includes(question.id))
    .map(({ index }) => index);

  if (!session || !currentQuestion) {
    return <div className="panel panel-padding">Session not found. <Link to="/" className="text-accent">Dashboard</Link></div>;
  }

  const handleAnswerChange = async (value: string, committed = false) => {
    if (deadline && Date.now() >= deadline) return;
    const answer: AnswerRecord = {
      questionId: currentQuestion.id,
      response: value,
      answeredAt: new Date().toISOString(),
      inputMethod: currentQuestion.questionType === "multiple_choice" ? "choice" : "text",
      committed: currentQuestion.questionType === "multiple_choice" || committed,
    };

    setSession((current) =>
      current
        ? {
            ...current,
            answers: {
              ...current.answers,
              [currentQuestion.id]: answer,
            },
          }
        : current,
    );
    await sessionService.saveAnswer(session.id, answer);
  };

  const handleSelectIndex = async (index: number) => {
    // Keep the visible enrichment question in step with the stored resume point.
    if (isEnrichment(session.testSetId)) {
      try {
        await sessionService.setCurrentQuestionIndex(session.id, index);
      } catch {
        setSubmitError("Could not save your place. Please try again.");
        return;
      }
      setSubmitError("");
    }
    setSession((current) =>
      current?.id === session.id ? { ...current, currentQuestionIndex: index } : current,
    );
    if (!isEnrichment(session.testSetId)) await sessionService.setCurrentQuestionIndex(session.id, index);
  };

  const task = winterTask(session.testSetId);
  const amc = isAmc(session.testSetId);
  const extra = isEnrichment(session.testSetId);
  const handleSubmit = async () => {
    if (unansweredIndexes.length > 0 && !expired) {
      if (task && !deadline) return handleSelectIndex(unansweredIndexes[0]);
      const confirmed = window.confirm(
        `You still have ${unansweredIndexes.length} unanswered question${unansweredIndexes.length === 1 ? "" : "s"}. Submit anyway?`,
      );

      if (!confirmed) {
        return;
      }
    }

    setIsSubmitting(true);
    if (currentQuestion.questionType !== "multiple_choice") {
      await handleAnswerChange(session.answers[currentQuestion.id]?.response ?? "", true);
    }
    try {
      const attempt = await sessionService.submitSession(session.id, support);
      navigate(`/results/${attempt.attemptId}`);
    } catch {
      setIsSubmitting(false);
      setSubmitError("Could not confirm submission. Check your saved progress before trying again.");
    }
  };

  const handleReviewUnanswered = async () => {
    if (unansweredIndexes.length === 0) {
      return;
    }

    await handleSelectIndex(unansweredIndexes[0]);
  };

  const toggleFlagForCurrentQuestion = () => {
    setFlaggedQuestionIds((current) =>
      current.includes(currentQuestion.id)
        ? current.filter((questionId) => questionId !== currentQuestion.id)
        : [...current, currentQuestion.id],
    );
  };

  const isCurrentQuestionAnswered = answeredIds.includes(currentQuestion.id);
  const isCurrentQuestionFlagged = flaggedQuestionIds.includes(currentQuestion.id);
  const isLastQuestion = session.currentQuestionIndex === questions.length - 1;
  const sessionTitle = session.understandingCheck ? "Understanding Check" : session.smartRetry ? "Smart Retry Session" : "Concept Test Session";

  return (
    <section className="space-y-6">
      <div className="grid gap-4 lg:grid-cols-[1.15fr_0.85fr]">
        <div className="panel panel-padding">
          <Link className="text-sm font-medium text-accent" to={amc ? "/amc8?stage="+task?.stage : extra ? "/enrichment" : task ? "/winter" : `/concept/${session.conceptId}`}>
            {amc ? "AMC 8 prep" : extra ? "Christmas Break Enrichment" : task ? "Winter Café" : "Back to concept"}
          </Link>
          <p className="mt-4 text-xs font-semibold uppercase tracking-[0.25em] text-accent">
            Question {session.currentQuestionIndex + 1} of {questions.length}
          </p>
          <h2 className="mt-2 text-3xl font-semibold text-ink">{task?.title ?? sessionTitle}</h2>
          <p className="mt-2 text-sm text-stone-600">
            {deadline ? "No calculator. The clock continues even if you leave." : task ? "Complete every question. You can pause and resume before your one submission." : session.smartRetry
              ? "This is a short 5-question targeted retry. Finish it, then return to your normal learning sequence."
              : "Autosave writes answers and current question position into local persistence."}
          </p>
        </div>

        <div className="panel panel-padding text-sm text-stone-600">
          <div className="grid gap-3 sm:grid-cols-4">
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
                Status
              </div>
              <div className="mt-1 font-semibold text-ink">
                {session.status.replace("_", " ")}
              </div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
                Answered
              </div>
              <div className="mt-1 font-semibold text-ink">{answeredIds.length}</div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
                Unanswered
              </div>
              <div className="mt-1 font-semibold text-rose-700">{unansweredIndexes.length}</div>
            </div>
            <div>
              <div className="text-xs font-semibold uppercase tracking-[0.2em] text-stone-500">
                Flagged
              </div>
              <div className="mt-1 font-semibold text-amber-700">
                {flaggedQuestionIds.length}
              </div>
            </div>
          </div>
        </div>
      </div>

      <aside className="panel panel-padding space-y-4">
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div>
            <h3 className="text-lg font-semibold text-ink">Question navigation</h3>
            <p className="mt-1 text-sm text-stone-600">
              Jump to any question and keep track of what still needs attention.
            </p>
          </div>
          <button
            className="secondary-link"
            disabled={unansweredIndexes.length === 0}
            onClick={() => void handleReviewUnanswered()}
            type="button"
          >
            Review unanswered questions
          </button>
        </div>
        <QuestionNav
          answeredIds={answeredIds}
          currentIndex={session.currentQuestionIndex}
          flaggedIds={flaggedQuestionIds}
          onSelect={handleSelectIndex}
          questionIds={session.questionIds}
        />
      </aside>

      <article
        className={`panel panel-padding space-y-5 ${
          isCurrentQuestionAnswered ? "" : "border-rose-300 ring-1 ring-rose-200"
        }`}
      >
        <div className="flex flex-wrap items-center justify-between gap-3">
          <div className="text-sm font-semibold uppercase tracking-[0.2em] text-stone-500">
            {currentQuestion.difficulty} difficulty
          </div>
          <button
            className={isCurrentQuestionFlagged ? "secondary-link border-amber-400 bg-amber-50 text-amber-900" : "secondary-link"}
            onClick={toggleFlagForCurrentQuestion}
            type="button"
          >
            {isCurrentQuestionFlagged ? "Unflag question" : "Flag for review"}
          </button>
        </div>
        {!isCurrentQuestionAnswered ? (
          <div className="rounded-2xl border border-rose-200 bg-rose-50 px-4 py-3 text-sm text-rose-800">
            This question is still unanswered.
          </div>
        ) : null}
        {isCurrentQuestionFlagged ? (
          <div className="rounded-2xl border border-amber-200 bg-amber-50 px-4 py-3 text-sm text-amber-900">
            Flagged for review before submission.
          </div>
        ) : null}
        <fieldset disabled={expired || isSubmitting} className="min-w-0">
        <QuestionRenderer
          answer={session.answers[currentQuestion.id]}
          onAnswerChange={handleAnswerChange}
          onAnswerCommit={(value) => void handleAnswerChange(value, true)}
          hideHint={amc || Boolean(session.understandingCheck)}
          question={currentQuestion}
        />
        </fieldset>
      </article>

      {session.understandingCheck || extra ? (
        <fieldset className="space-y-2">
          <legend className="font-semibold">{extra ? "Did you have help with this set?" : "Did you have help with this check?"}</legend>
          <label className="mr-6 inline-flex gap-2"><input type="radio" name="support" checked={support === "independent"} onChange={() => setSupport("independent")} />I worked independently</label>
          <label className="inline-flex gap-2"><input type="radio" name="support" checked={support === "help"} onChange={() => setSupport("help")} />I had help</label>
        </fieldset>
      ) : null}
      <div className="sticky bottom-4 z-10">
        {submitError && <p role="alert" className="bg-white p-2 text-rose-700">{submitError}</p>}
        <div className="panel panel-padding flex flex-col gap-3 border-stone-300 bg-white/95 backdrop-blur sm:flex-row sm:items-center sm:justify-between">
          <div className="flex flex-wrap gap-x-2 text-sm leading-6 text-stone-600">
            {deadline && <strong className="mr-3 tabular-nums text-indigo-900" role="timer">{expired ? "Time up · Submit for your score" : Math.floor(remaining / 60) + ":" + String(remaining % 60).padStart(2, "0") + " left"}</strong>}
            <span>{answeredIds.length} answered</span>
            <span className="mx-2 hidden sm:inline">•</span>
            <span className="text-rose-700">{unansweredIndexes.length} unanswered</span>
            <span className="mx-2 hidden sm:inline">•</span>
            <span className="text-amber-700">{flaggedQuestionIds.length} flagged</span>
          </div>
          <div className="flex w-full flex-wrap items-center gap-3 sm:w-auto sm:justify-end">
            <button
              className="secondary-link"
              disabled={session.currentQuestionIndex === 0}
              onClick={() => void handleSelectIndex(session.currentQuestionIndex - 1)}
              type="button"
            >
              Previous
            </button>
            {isLastQuestion ? (
              <button
                className={`action-link ${unansweredIndexes.length > 0 ? "bg-rose-700" : ""}`}
                disabled={isSubmitting}
                onClick={() => void handleSubmit()}
                type="button"
              >
                {isSubmitting ? "Submitting..." : task && !deadline && unansweredIndexes.length ? "Review unanswered" : "Submit test"}
              </button>
            ) : (
              <>
                <button
                  className="secondary-link"
                  onClick={() => void handleSelectIndex(session.currentQuestionIndex + 1)}
                  type="button"
                >
                  Next
                </button>
                <button
                  className={`action-link ${unansweredIndexes.length > 0 ? "bg-rose-700" : ""}`}
                  disabled={isSubmitting}
                  onClick={() => void handleSubmit()}
                  type="button"
                >
                  {isSubmitting ? "Submitting..." : task && !deadline && unansweredIndexes.length ? "Review unanswered" : "Submit test"}
                </button>
              </>
            )}
          </div>
        </div>
      </div>
    </section>
  );
}
