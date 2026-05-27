import { Ionicons } from '@expo/vector-icons';
import { router } from 'expo-router';
import { useState } from 'react';
import {
  KeyboardAvoidingView,
  Platform,
  Pressable,
  ScrollView,
  StyleSheet,
  Text,
  View,
} from 'react-native';
import { SafeAreaView } from 'react-native-safe-area-context';
import { BrandMark } from '@/components/common/BrandMark';
import { Button } from '@/components/common/Button';
import { Input } from '@/components/common/Input';
import { LanguageSwitcher } from '@/components/common/LanguageSwitcher';
import { colors, radius, shadows, spacing, typography } from '@/constants/theme';
import { registerSchema } from '@/helpers/validators';
import { useAuthStore } from '@/stores/auth';
import { useT, type DictKey } from '@/stores/locale';

type Field = 'name' | 'email' | 'password' | 'confirm';
type FieldErrors = Partial<Record<Field, DictKey>>;

export default function RegisterScreen() {
  const t = useT();
  const register = useAuthStore((s) => s.register);
  const status = useAuthStore((s) => s.status);
  const storeErrorKey = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const [values, setValues] = useState({
    name: '',
    email: '',
    password: '',
    confirm: '',
  });
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const submitting = status === 'loading';

  const update = (field: Field, value: string) => {
    setValues((prev) => ({ ...prev, [field]: value }));
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (storeErrorKey) clearError();
  };

  const handleSubmit = async () => {
    setErrors({});
    try {
      await registerSchema.validate(values, { abortEarly: false });
    } catch (err) {
      const fieldErrors: FieldErrors = {};
      const inner = (err as { inner?: { path?: string; message: string }[] }).inner ?? [];
      inner.forEach(({ path, message }) => {
        if (path && !fieldErrors[path as Field]) {
          fieldErrors[path as Field] = message as DictKey;
        }
      });
      setErrors(fieldErrors);
      return;
    }
    await register({
      name: values.name,
      email: values.email,
      password: values.password,
    });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <Pressable
            accessibilityRole="button"
            hitSlop={12}
            onPress={() => (router.canGoBack() ? router.back() : router.replace('/auth/login'))}
            style={styles.back}
          >
            <Ionicons name="chevron-back" size={24} color={colors.text} />
          </Pressable>
          <LanguageSwitcher />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <BrandMark variant="hero" tagline={t('register.tagline')} />
          </View>

          <View style={styles.card}>
            <Text style={styles.cardTitle}>{t('register.title')}</Text>

            <Input
              label={t('register.nameLabel')}
              placeholder={t('register.namePlaceholder')}
              value={values.name}
              onChangeText={(v) => update('name', v)}
              autoCapitalize="words"
              autoCorrect={false}
              returnKeyType="next"
              error={errors.name ? t(errors.name) : undefined}
              leftAdornment={
                <Ionicons name="person-outline" size={20} color={colors.textMuted} />
              }
            />
            <Input
              label={t('login.emailLabel')}
              placeholder={t('login.emailPlaceholder')}
              value={values.email}
              onChangeText={(v) => update('email', v)}
              autoCapitalize="none"
              keyboardType="email-address"
              autoComplete="email"
              autoCorrect={false}
              returnKeyType="next"
              error={errors.email ? t(errors.email) : undefined}
              leftAdornment={
                <Ionicons name="mail-outline" size={20} color={colors.textMuted} />
              }
            />
            <Input
              label={t('login.passwordLabel')}
              placeholder={t('login.passwordPlaceholder')}
              value={values.password}
              onChangeText={(v) => update('password', v)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="next"
              error={errors.password ? t(errors.password) : undefined}
              leftAdornment={
                <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} />
              }
              rightAdornment={
                <Pressable
                  accessibilityRole="button"
                  accessibilityLabel={
                    showPassword ? t('login.hidePassword') : t('login.showPassword')
                  }
                  hitSlop={8}
                  onPress={() => setShowPassword((v) => !v)}
                >
                  <Ionicons
                    name={showPassword ? 'eye-off-outline' : 'eye-outline'}
                    size={20}
                    color={colors.textMuted}
                  />
                </Pressable>
              }
            />
            <Input
              label={t('register.confirmLabel')}
              placeholder={t('login.passwordPlaceholder')}
              value={values.confirm}
              onChangeText={(v) => update('confirm', v)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
              error={errors.confirm ? t(errors.confirm) : undefined}
              leftAdornment={
                <Ionicons name="lock-closed-outline" size={20} color={colors.textMuted} />
              }
            />

            {storeErrorKey ? (
              <View style={styles.banner}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.bannerText}>{t(storeErrorKey)}</Text>
              </View>
            ) : null}

            <Button
              label={submitting ? t('register.submitting') : t('register.submit')}
              loading={submitting}
              onPress={handleSubmit}
            />

            <View style={styles.linkRow}>
              <Text style={styles.linkText}>{t('register.hasAccount')}</Text>
              <Pressable hitSlop={8} onPress={() => (router.canGoBack() ? router.back() : router.replace('/auth/login'))}>
                <Text style={styles.link}>{t('register.signIn')}</Text>
              </Pressable>
            </View>
          </View>
        </ScrollView>
      </KeyboardAvoidingView>
    </SafeAreaView>
  );
}

const styles = StyleSheet.create({
  safe: {
    flex: 1,
    backgroundColor: colors.pageBackground,
  },
  flex: { flex: 1 },
  topBar: {
    flexDirection: 'row',
    alignItems: 'center',
    justifyContent: 'space-between',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  back: {
    width: 40,
    height: 40,
    alignItems: 'center',
    justifyContent: 'center',
    marginLeft: -spacing.sm,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  hero: {
    alignItems: 'center',
    marginTop: spacing.xs,
    marginBottom: spacing.lg,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadows.card,
  },
  cardTitle: {
    ...typography.heading,
    color: colors.text,
  },
  banner: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.sm,
    backgroundColor: '#FEF2F2',
    borderWidth: 1,
    borderColor: '#FECACA',
    paddingVertical: spacing.sm,
    paddingHorizontal: spacing.md,
    borderRadius: radius.md,
  },
  bannerText: {
    ...typography.caption,
    color: colors.danger,
    flex: 1,
  },
  linkRow: {
    flexDirection: 'row',
    justifyContent: 'center',
    alignItems: 'center',
    gap: spacing.xs,
    marginTop: spacing.xs,
  },
  linkText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  link: {
    ...typography.caption,
    color: colors.primary,
    fontWeight: '600',
  },
});
