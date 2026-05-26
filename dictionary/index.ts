import { I18n } from 'i18n-js';
import { getLocales } from 'expo-localization';
import es from './es';
import en from './en';

export const SUPPORTED_LOCALES = ['es', 'en'] as const;
export type LocaleCode = (typeof SUPPORTED_LOCALES)[number];

export const i18n = new I18n({ es, en });
i18n.enableFallback = true;
i18n.defaultLocale = 'es';

const deviceLocale = getLocales()[0]?.languageCode ?? 'es';
i18n.locale = (SUPPORTED_LOCALES as readonly string[]).includes(deviceLocale)
  ? (deviceLocale as LocaleCode)
  : 'es';
