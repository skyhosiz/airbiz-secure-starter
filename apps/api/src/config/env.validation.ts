// RTE: Validates runtime environment variables at the NestJS configuration boundary.
// Boundary: fail-fast env validation only; must not access the database, network, or business services.
type RuntimeEnv = Record<string, unknown>;

const PLACEHOLDER_SECRET_PATTERNS = ['replace-with', 'placeholder', 'changeme', 'change-me', 'example'];

function readRequiredSecret(config: RuntimeEnv, name: string, minLength: number) {
  const rawValue = config[name];
  const value = typeof rawValue === 'string' ? rawValue.trim() : '';
  const normalizedValue = value.toLowerCase();

  if (!value) {
    throw new Error(`${name} is required`);
  }

  if (
    (value.startsWith('<') && value.endsWith('>')) ||
    PLACEHOLDER_SECRET_PATTERNS.some((pattern) => normalizedValue.includes(pattern))
  ) {
    throw new Error(`${name} contains a placeholder value`);
  }

  if (value.length < minLength) {
    throw new Error(`${name} must be at least ${minLength} characters`);
  }

  return value;
}

export function validateRuntimeEnv(config: RuntimeEnv) {
  return {
    ...config,
    SESSION_SECRET: readRequiredSecret(config, 'SESSION_SECRET', 32),
    LINE_CHANNEL_SECRET: readRequiredSecret(config, 'LINE_CHANNEL_SECRET', 16),
  };
}
