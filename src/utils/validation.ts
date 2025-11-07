import * as Yup from 'yup';

export const loginValidationSchema = Yup.object().shape({
  orgCode: Yup.string().required('Organization Code is required'),
  userID: Yup.string().required('User ID is required'),
  password: Yup.string().min(5, 'Password must be at least 5 characters').required('Password is required'),
});

export const signupValidationSchema = Yup.object().shape({
  orgCode: Yup.string().required('Organization Code is required'),
  employeeCode: Yup.string().required('Employee Code is required'),
  fullName: Yup.string().required('Full Name is required'),
  password: Yup.string().min(5, 'Password must be at least 5 characters').required('Password is required'),
  confirmPassword: Yup.string()
    .oneOf([Yup.ref('password')], 'Passwords do not match')
    .required('Confirm Password is required'),
});
