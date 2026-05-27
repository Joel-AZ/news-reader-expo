import * as yup from 'yup';

export const loginSchema = yup.object({
  email: yup
    .string()
    .trim()
    .required('login.errors.required')
    .email('login.errors.invalidEmail'),
  password: yup
    .string()
    .required('login.errors.required')
    .min(6, 'login.errors.minPassword'),
});

export const registerSchema = yup.object({
  name: yup
    .string()
    .trim()
    .required('login.errors.required')
    .min(2, 'register.errors.minName'),
  email: yup
    .string()
    .trim()
    .required('login.errors.required')
    .email('login.errors.invalidEmail'),
  password: yup
    .string()
    .required('login.errors.required')
    .min(6, 'login.errors.minPassword'),
  confirm: yup
    .string()
    .required('login.errors.required')
    .oneOf([yup.ref('password')], 'register.errors.passwordMismatch'),
});

export type LoginFormValues = yup.InferType<typeof loginSchema>;
export type RegisterFormValues = yup.InferType<typeof registerSchema>;
