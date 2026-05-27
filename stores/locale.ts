import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { i18n, type LocaleCode } from '@/dictionary';
import type { Dictionary } from '@/dictionary/es';

type LocaleState = {
  locale: LocaleCode;
  setLocale: (locale: LocaleCode) => void;
};

export const useLocaleStore = create<LocaleState>()(
  persist(
    (set) => ({
      locale: (i18n.locale as LocaleCode) ?? 'es',
      setLocale: (locale) => {
        i18n.locale = locale;
        set({ locale });
      },
    }),
    {
      name: 'locale-storage',
      storage: createJSONStorage(() => AsyncStorage),
      onRehydrateStorage: () => (state) => {
        if (state?.locale) {
          i18n.locale = state.locale;
        }
      },
    },
  ),
);

type DotKeys<T, Prefix extends string = ''> = {
  [K in keyof T & string]: T[K] extends string
    ? `${Prefix}${K}`
    : T[K] extends object
      ? DotKeys<T[K], `${Prefix}${K}.`>
      : never;
}[keyof T & string];

export type DictKey = DotKeys<Dictionary>;

export type Translate = (key: DictKey, params?: Record<string, unknown>) => string;

export const useT = (): Translate => {
  useLocaleStore((s) => s.locale);
  return (key, params) => i18n.t(key, params);
};
