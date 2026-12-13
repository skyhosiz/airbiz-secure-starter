type RecoveryCodeStatusPayload = {
  unusedCount: number;
};

type RecoveryCodeGeneratePayload = RecoveryCodeStatusPayload & {
  recoveryCodes: string[];
};


export function isRecoveryCodeStatusPayload(value: unknown): value is RecoveryCodeStatusPayload {
  if (!value || typeof value !== 'object') {
    return false;
  }

  const payload = value as Partial<RecoveryCodeStatusPayload>;
  return typeof payload.unusedCount === 'number' && Number.isInteger(payload.unusedCount) && payload.unusedCount >= 0;
}

export function isRecoveryCodeGeneratePayload(value: unknown): value is RecoveryCodeGeneratePayload {
  if (!isRecoveryCodeStatusPayload(value)) {
    return false;
  }

  const payload = value as Partial<RecoveryCodeGeneratePayload>;
  return Array.isArray(payload.recoveryCodes) && payload.recoveryCodes.every((code) => typeof code === 'string');
}
