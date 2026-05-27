import { Alert, Linking } from 'react-native';

export type LinkScheme = 'tel' | 'mailto' | 'web';

const normalize = (scheme: LinkScheme, value: string): string => {
  const trimmed = value.trim();
  if (scheme === 'tel') return `tel:${trimmed.replace(/\s+/g, '')}`;
  if (scheme === 'mailto') return `mailto:${trimmed}`;
  if (/^https?:\/\//i.test(trimmed)) return trimmed;
  return `https://${trimmed}`;
};

type Options = {
  errorTitle?: string;
  errorMessage?: string;
};

export const openLink = async (
  scheme: LinkScheme,
  value: string,
  options: Options = {},
): Promise<boolean> => {
  const url = normalize(scheme, value);
  try {
    await Linking.openURL(url);
    return true;
  } catch {
    Alert.alert(
      options.errorTitle ?? 'Link',
      options.errorMessage ?? `Could not open ${url}`,
    );
    return false;
  }
};
