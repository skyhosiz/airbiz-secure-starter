import { createSelfContainedFixtures } from './fixtures';
import { assertInvoiceCreateUiSafetyGate } from './safety';
import { setSetupBlocker } from './state';

export async function setupInvoiceCreateUiFixtures() {
  const safetyBlocker = await assertInvoiceCreateUiSafetyGate();

  if (safetyBlocker) {
    setSetupBlocker(safetyBlocker);
    return;
  }

  try {
    await createSelfContainedFixtures();
  } catch {
    setSetupBlocker('fixture-setup-failed');
  }
}
