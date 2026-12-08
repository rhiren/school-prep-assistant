import type { Question } from "../domain/models";

export function QuestionImage({ question }: { question: Question }) {
  if (!question.image) return null;
  return <figure className="mx-auto my-4 w-full max-w-lg">
    <img className="block h-auto w-full" src={`${import.meta.env.BASE_URL}${question.image.src}`} alt={question.image.alt} />
  </figure>;
}
