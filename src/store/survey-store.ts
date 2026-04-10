import { create } from 'zustand';
import { persist } from 'zustand/middleware';

// ========================
// Types
// ========================

export type SurveyStatus = 'draft' | 'published' | 'closed';

export interface ISurveyResponse {
  id: string;
  surveyId: string;
  answers: Record<string, unknown>;
  submittedAt: string;
}

export interface ISurvey {
  id: string;
  title: string;
  description: string;
  schema: Record<string, unknown>;
  status: SurveyStatus;
  publicUrl: string | null;
  createdAt: string;
  updatedAt: string;
  responses: ISurveyResponse[];
}

interface SurveyStore {
  surveys: ISurvey[];

  addSurvey: (data: { title: string; description: string; schema: Record<string, unknown> }) => string;
  updateSurvey: (id: string, patch: Partial<Pick<ISurvey, 'title' | 'description' | 'schema'>>) => void;
  deleteSurvey: (id: string) => void;
  publish: (id: string) => string; // returns publicUrl
  closeSurvey: (id: string) => void;
  reopenSurvey: (id: string) => string;
  addResponse: (surveyId: string, answers: Record<string, unknown>) => void;
  getSurvey: (id: string) => ISurvey | undefined;
}

function genId() {
  return Date.now().toString(36) + Math.random().toString(36).slice(2, 8);
}

function makePublicUrl(id: string) {
  return `${window.location.origin}/fill/${id}`;
}

export const useSurveyStore = create<SurveyStore>()(
  persist(
    (set, get) => ({
      surveys: [],

      addSurvey({ title, description, schema }) {
        const id = genId();
        const now = new Date().toISOString();
        const survey: ISurvey = {
          id,
          title,
          description,
          schema,
          status: 'draft',
          publicUrl: null,
          createdAt: now,
          updatedAt: now,
          responses: [],
        };
        set((s) => ({ surveys: [survey, ...s.surveys] }));
        return id;
      },

      updateSurvey(id, patch) {
        set((s) => ({
          surveys: s.surveys.map((sv) =>
            sv.id === id
              ? {
                  ...sv,
                  ...patch,
                  updatedAt: new Date().toISOString(),
                }
              : sv
          ),
        }));
      },

      deleteSurvey(id) {
        set((s) => ({ surveys: s.surveys.filter((sv) => sv.id !== id) }));
      },

      publish(id) {
        const url = makePublicUrl(id);
        set((s) => ({
          surveys: s.surveys.map((sv) =>
            sv.id === id
              ? { ...sv, status: 'published' as const, publicUrl: url, updatedAt: new Date().toISOString() }
              : sv
          ),
        }));
        return url;
      },

      closeSurvey(id) {
        set((s) => ({
          surveys: s.surveys.map((sv) =>
            sv.id === id ? { ...sv, status: 'closed' as const, updatedAt: new Date().toISOString() } : sv
          ),
        }));
      },

      reopenSurvey(id) {
        const url = makePublicUrl(id);
        set((s) => ({
          surveys: s.surveys.map((sv) =>
            sv.id === id
              ? { ...sv, status: 'published' as const, publicUrl: url, updatedAt: new Date().toISOString() }
              : sv
          ),
        }));
        return url;
      },

      addResponse(surveyId, answers) {
        set((s) => ({
          surveys: s.surveys.map((sv) =>
            sv.id === surveyId
              ? {
                  ...sv,
                  responses: [
                    ...sv.responses,
                    { id: genId(), surveyId, answers, submittedAt: new Date().toISOString() },
                  ],
                }
              : sv
          ),
        }));
      },

      getSurvey(id) {
        return get().surveys.find((s) => s.id === id);
      },
    }),
    {
      name: 'survey-builder-storage',
    }
  )
);
