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

export type LoginFormValues = yup.InferType<typeof loginSchema>;
