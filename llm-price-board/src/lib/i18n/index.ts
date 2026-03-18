'use client';
import { createContext, useContext } from 'react';
import { Dict, LocaleCode } from './types';
import { ko, en, ja, zh } from './ko-en-ja-zh';
import { es, de, fr, pt } from './eu-1';
import { it, nl, pl, sv, ru } from './eu-2';
import { tr, ar, hi, id, vi, th } from './asia';

export const dicts: Record<string, Dict> = { ko, en, ja, zh, es, de, fr, pt, it, nl, pl, sv, ru, tr, ar, hi, id, vi, th };

export const I18nContext = createContext<Dict>(ko);
export const useT = () => useContext(I18nContext);

export { LOCALES } from './types';
export type { Dict, LocaleCode } from './types';
