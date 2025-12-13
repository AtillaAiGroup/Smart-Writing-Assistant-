import React from 'react';

export enum Language {
  PERSIAN = 'fa',
  ENGLISH = 'en'
}

export interface Correction {
  original: string;
  suggestion: string;
  explanation: string;
  type: 'grammar' | 'spelling' | 'style';
}

export interface TextSuggestion {
  text: string;
  tone: 'formal' | 'casual' | 'creative';
}

export interface AppState {
  text: string;
  language: Language;
  corrections: Correction[];
  suggestions: TextSuggestion[];
  isAnalyzing: boolean;
  isSuggesting: boolean;
  error: string | null;
}

export interface TabItem {
  id: string;
  label: string;
  icon: React.ReactNode;
}