// RTE: Validates new passwords for the required owner/admin password reset flow.
// Boundary: policy checks only; does not hash, persist, log, or inspect user records.
const MIN_REQUIRED_RESET_PASSWORD_LENGTH = 12;

type PasswordClass = 'lowercase' | 'uppercase' | 'number' | 'symbol';

function getPasswordClasses(password: string) {
  const classes = new Set<PasswordClass>();

  if (/[a-z]/.test(password)) {
    classes.add('lowercase');
  }

  if (/[A-Z]/.test(password)) {
    classes.add('uppercase');
  }

  if (/[0-9]/.test(password)) {
    classes.add('number');
  }

  if (/[^A-Za-z0-9]/.test(password)) {
    classes.add('symbol');
  }

  return classes;
}

export function validateRequiredResetPassword(currentPassword: string, newPassword: string) {
  const errors: string[] = [];

  if (newPassword.length < MIN_REQUIRED_RESET_PASSWORD_LENGTH) {
    errors.push(`New password must be at least ${MIN_REQUIRED_RESET_PASSWORD_LENGTH} characters.`);
  }

  if (newPassword === currentPassword) {
    errors.push('New password must be different from the current password.');
  }

  if (getPasswordClasses(newPassword).size < 3) {
    errors.push('New password must include at least three of: lowercase, uppercase, number, symbol.');
  }

  return errors;
}
