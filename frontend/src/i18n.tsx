import { createContext, useContext, useEffect, useMemo, useState, type ReactNode } from "react";

import type { Lang } from "./api";

export type { Lang };

const en = {
  subtitle: "Compare your resume with a job description, see your gaps, and practice the interview with an AI coach.",
  language: "Language",
  navSections: "Sections",
  navAnalyze: "Analyze",
  navReport: "Match report",
  navDocuments: "Career documents",
  navCoach: "Interview coach",
  assistantTitle: "AI Assistant",
  assistantLead: "Analyze your match in seconds.",
  assistantText: "Compare skills, gaps and the questions you are likely to face.",
  jobLabel: "Job description",
  jobPlaceholder: "Paste the job description here",
  resumeLabel: "Your resume",
  resumePlaceholder: "Paste your resume as plain text or upload a PDF",
  uploadResume: "Upload PDF",
  readingResume: "Reading…",
  resumeLoaded: (name: string) => `Text loaded from ${name}. Review it before analyzing.`,
  resumeTruncated: "The file was long, so only the first 20,000 characters were loaded.",
  resumeReadFailed: "Could not read this file.",
  analyze: "Analyze match",
  analyzing: "Analyzing…",
  somethingWrong: "Something went wrong.",
  reportTitle: "Match report",
  matchScore: "Match score",
  match: "match",
  gaugeLabel: (score: number) => `Match score: ${score} out of 100`,
  summary: "Summary",
  strengths: "Strengths",
  gaps: "Gaps",
  bullets: "Suggested resume bullets",
  questions: "Likely interview questions",
  docsTitle: "Your career documents",
  docsHint:
    "Upload your resume, project READMEs or notes (PDF, .md or .txt, up to 2 MB). The interview coach searches them before answering. Only you can see your files.",
  uploadDocument: "Upload document",
  uploading: "Uploading…",
  removeAll: "Remove all",
  excerpts: "excerpts",
  uploadFailed: "Upload failed.",
  removeFailed: "Could not remove your documents.",
  coachTitle: "Interview coach",
  yourMessage: "Your message",
  chatPlaceholder: "e.g. How should I explain my testing experience?",
  send: "Send",
  thinking: "Thinking…",
  you: "You:",
  coach: "Coach:",
  chatFailed: "Chat failed.",
  sources: "Sources:",
};

export type Messages = typeof en;

const pt: Messages = {
  subtitle: "Compare seu currículo com a vaga, veja suas lacunas e treine a entrevista com um coach de IA.",
  language: "Idioma",
  navSections: "Seções",
  navAnalyze: "Analisar",
  navReport: "Relatório",
  navDocuments: "Documentos",
  navCoach: "Coach de entrevista",
  assistantTitle: "Assistente de IA",
  assistantLead: "Analise sua compatibilidade em segundos.",
  assistantText: "Compare habilidades, lacunas e as perguntas que você provavelmente vai ouvir.",
  jobLabel: "Descrição da vaga",
  jobPlaceholder: "Cole aqui a descrição da vaga",
  resumeLabel: "Seu currículo",
  resumePlaceholder: "Cole seu currículo em texto ou envie um PDF",
  uploadResume: "Enviar PDF",
  readingResume: "Lendo…",
  resumeLoaded: (name: string) => `Texto carregado de ${name}. Revise antes de analisar.`,
  resumeTruncated: "O arquivo era longo, então só os primeiros 20.000 caracteres foram carregados.",
  resumeReadFailed: "Não foi possível ler este arquivo.",
  analyze: "Analisar compatibilidade",
  analyzing: "Analisando…",
  somethingWrong: "Algo deu errado.",
  reportTitle: "Relatório de compatibilidade",
  matchScore: "Compatibilidade",
  match: "compatível",
  gaugeLabel: (score: number) => `Compatibilidade: ${score} de 100`,
  summary: "Resumo",
  strengths: "Pontos fortes",
  gaps: "Lacunas",
  bullets: "Sugestões para o currículo",
  questions: "Prováveis perguntas da entrevista",
  docsTitle: "Seus documentos de carreira",
  docsHint:
    "Envie seu currículo, READMEs de projetos ou anotações (PDF, .md ou .txt, até 2 MB). O coach de entrevista consulta esses arquivos antes de responder. Só você vê seus arquivos.",
  uploadDocument: "Enviar documento",
  uploading: "Enviando…",
  removeAll: "Remover todos",
  excerpts: "trechos",
  uploadFailed: "Falha no envio.",
  removeFailed: "Não foi possível remover seus documentos.",
  coachTitle: "Coach de entrevista",
  yourMessage: "Sua mensagem",
  chatPlaceholder: "Ex.: Como explico minha experiência com testes?",
  send: "Enviar",
  thinking: "Pensando…",
  you: "Você:",
  coach: "Coach:",
  chatFailed: "Falha no chat.",
  sources: "Fontes:",
};

export const messages: Record<Lang, Messages> = { en, pt };

const STORAGE_KEY = "ai-job-copilot-lang";

function initialLang(): Lang {
  try {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved === "en" || saved === "pt") return saved;
  } catch {
    // Storage blocked: fall back to the browser language.
  }
  return typeof navigator !== "undefined" && navigator.language?.toLowerCase().startsWith("pt") ? "pt" : "en";
}

type I18n = { lang: Lang; t: Messages; setLang: (lang: Lang) => void };

// Default value lets components render in English without a provider (e.g. in unit tests).
const I18nContext = createContext<I18n>({ lang: "en", t: en, setLang: () => {} });

export function I18nProvider({ children }: { children: ReactNode }) {
  const [lang, setLang] = useState<Lang>(initialLang);

  useEffect(() => {
    document.documentElement.lang = lang === "pt" ? "pt-BR" : "en";
    try {
      localStorage.setItem(STORAGE_KEY, lang);
    } catch {
      // Ignore: the choice just won't persist.
    }
  }, [lang]);

  const value = useMemo(() => ({ lang, t: messages[lang], setLang }), [lang]);
  return <I18nContext.Provider value={value}>{children}</I18nContext.Provider>;
}

export function useI18n(): I18n {
  return useContext(I18nContext);
}
