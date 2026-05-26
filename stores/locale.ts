import AsyncStorage from '@react-native-async-storage/async-storage';
import { create } from 'zustand';
import { createJSONStorage, persist } from 'zustand/middleware';
import { i18n, type LocaleCode } from '@/dictionary';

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

export const useT = () => {
  useLocaleStore((s) => s.locale);
  return (key: string, params?: Record<string, unknown>) => i18n.t(key, params);
};
