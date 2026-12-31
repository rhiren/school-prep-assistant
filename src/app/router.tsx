import { Navigate, createHashRouter, type RouteObject } from "react-router-dom";
import { AppLayout } from "../components/AppLayout";
import { ConceptPage } from "../routes/ConceptPage";
import { ConceptTutorialPage } from "../routes/ConceptTutorialPage";
import { CoursePage } from "../routes/CoursePage";
import { CoursesPage } from "../routes/CoursesPage";
import { HomePage } from "../routes/HomePage";
import { NotebookPage } from "../routes/NotebookPage";
import { ProgressPage } from "../routes/ProgressPage";
import { ResultsPage } from "../routes/ResultsPage";
import { TestPage } from "../routes/TestPage";
import { WinterPage } from "../routes/WinterPage";

export const routes: RouteObject[] = [
  {
    path: "/",
    element: <AppLayout />,
    children: [
      { path: "notebook", element: <NotebookPage /> },
      { path: "amc8", element: <WinterPage competition /> },
      { path: "winter", element: <WinterPage /> },
      { path: "enrichment", element: <WinterPage extra /> },
      {
        index: true,
        element: <HomePage />,
      },
      {
        path: "subjects",
        element: <CoursesPage />,
      },
      {
        path: "courses",
        element: <Navigate replace to="/subjects" />,
      },
      {
        path: "course/:courseId",
        element: <CoursePage />,
      },
      {
        path: "concept/:conceptId",
        element: <ConceptPage />,
      },
      {
        path: "concept/:conceptId/tutorial",
        element: <ConceptTutorialPage />,
      },
      {
        path: "test/:sessionId",
        element: <TestPage />,
      },
      {
        path: "results/:attemptId",
        element: <ResultsPage />,
      },
      {
        path: "progress",
        element: <ProgressPage />,
      },
    ],
  },
];

export const router = createHashRouter(routes);
