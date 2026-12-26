export const PASSWORD_RULES = [
  { label: "6 characters or more", test: (value) => value.length >= 6 },
  { label: "One capital letter", test: (value) => /[A-Z]/.test(value) },
  { label: "One small letter", test: (value) => /[a-z]/.test(value) },
  { label: "One number", test: (value) => /[0-9]/.test(value) },
  { label: "One symbol", test: (value) => /[!@#$%^&*(),.?":{}|<>]/.test(value) },
];

export const isStrongPassword = (value) => PASSWORD_RULES.every(({ test }) => test(value));
