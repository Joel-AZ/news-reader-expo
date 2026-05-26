import { Ionicons } from '@expo/vector-icons';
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
import { loginSchema } from '@/helpers/validators';
import { useAuthStore } from '@/stores/auth';
import { useT } from '@/stores/locale';

type FieldErrors = Partial<Record<'email' | 'password', string>>;

export default function LoginScreen() {
  const t = useT();
  const login = useAuthStore((s) => s.login);
  const loginAsGuest = useAuthStore((s) => s.loginAsGuest);
  const status = useAuthStore((s) => s.status);
  const storeErrorKey = useAuthStore((s) => s.error);
  const clearError = useAuthStore((s) => s.clearError);

  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [showPassword, setShowPassword] = useState(false);
  const [errors, setErrors] = useState<FieldErrors>({});

  const submitting = status === 'loading';

  const handleChange = (field: 'email' | 'password', value: string) => {
    if (field === 'email') setEmail(value);
    else setPassword(value);
    if (errors[field]) setErrors((prev) => ({ ...prev, [field]: undefined }));
    if (storeErrorKey) clearError();
  };

  const handleSubmit = async () => {
    setErrors({});
    try {
      await loginSchema.validate({ email, password }, { abortEarly: false });
    } catch (err) {
      const fieldErrors: FieldErrors = {};
      const inner = (err as { inner?: { path?: string; message: string }[] }).inner ?? [];
      inner.forEach(({ path, message }) => {
        if (path && !fieldErrors[path as keyof FieldErrors]) {
          fieldErrors[path as keyof FieldErrors] = message;
        }
      });
      setErrors(fieldErrors);
      return;
    }
    await login({ email: email.trim(), password });
  };

  return (
    <SafeAreaView style={styles.safe} edges={['top', 'bottom']}>
      <KeyboardAvoidingView
        style={styles.flex}
        behavior={Platform.OS === 'ios' ? 'padding' : undefined}
      >
        <View style={styles.topBar}>
          <LanguageSwitcher />
        </View>

        <ScrollView
          contentContainerStyle={styles.scroll}
          keyboardShouldPersistTaps="handled"
          showsVerticalScrollIndicator={false}
        >
          <View style={styles.hero}>
            <BrandMark variant="hero" tagline={t('login.tagline')} />
          </View>

          <View style={styles.card}>
            <Input
              label={t('login.emailLabel')}
              placeholder={t('login.emailPlaceholder')}
              value={email}
              onChangeText={(v) => handleChange('email', v)}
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
              value={password}
              onChangeText={(v) => handleChange('password', v)}
              secureTextEntry={!showPassword}
              autoCapitalize="none"
              autoCorrect={false}
              returnKeyType="done"
              onSubmitEditing={handleSubmit}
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

            {storeErrorKey ? (
              <View style={styles.banner}>
                <Ionicons name="alert-circle" size={18} color={colors.danger} />
                <Text style={styles.bannerText}>{t(storeErrorKey)}</Text>
              </View>
            ) : null}

            <Button
              label={submitting ? t('login.submitting') : t('login.submit')}
              loading={submitting}
              onPress={handleSubmit}
            />

            <View style={styles.divider}>
              <View style={styles.dividerLine} />
              <Text style={styles.dividerText}>{t('login.or')}</Text>
              <View style={styles.dividerLine} />
            </View>

            <Button
              variant="ghost"
              label={t('login.guest')}
              onPress={loginAsGuest}
              leftIcon={
                <Ionicons name="person-outline" size={18} color={colors.primary} />
              }
            />
          </View>

          <Text style={styles.terms}>
            {t('login.termsLead')}{' '}
            <Text style={styles.termsLink}>{t('login.termsLink')}</Text>{' '}
            {t('login.termsAnd')}{' '}
            <Text style={styles.termsLink}>{t('login.privacyLink')}</Text>.
          </Text>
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
    justifyContent: 'flex-end',
    paddingHorizontal: spacing.lg,
    paddingTop: spacing.sm,
    paddingBottom: spacing.md,
  },
  scroll: {
    flexGrow: 1,
    paddingHorizontal: spacing.lg,
    paddingBottom: spacing.xl,
  },
  hero: {
    alignItems: 'center',
    marginTop: spacing.md,
    marginBottom: spacing.xl,
  },
  card: {
    backgroundColor: colors.card,
    borderRadius: radius.lg,
    padding: spacing.lg,
    gap: spacing.md,
    ...shadows.card,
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
  divider: {
    flexDirection: 'row',
    alignItems: 'center',
    gap: spacing.md,
    marginVertical: spacing.xs,
  },
  dividerLine: {
    flex: 1,
    height: 1,
    backgroundColor: colors.border,
  },
  dividerText: {
    ...typography.caption,
    color: colors.textMuted,
  },
  terms: {
    ...typography.caption,
    color: colors.textMuted,
    textAlign: 'center',
    marginTop: spacing.xl,
    paddingHorizontal: spacing.md,
    lineHeight: 18,
  },
  termsLink: {
    color: colors.primary,
    fontWeight: '600',
  },
});
