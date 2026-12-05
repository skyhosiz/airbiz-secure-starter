import { useEffect, useState } from 'react';
import { fetchLinkMetadata, generateLink, revokeLink } from './api';
import type { PublicPaymentLinkMetadata } from './types';

export function usePaymentLink(invoiceId: string) {
  const [metadata, setMetadata] = useState<PublicPaymentLinkMetadata | null>(null);
  const [freshPaymentUrl, setFreshPaymentUrl] = useState<string | null>(null);
  const [isLoading, setIsLoading] = useState(true);
  const [isMutating, setIsMutating] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [copyState, setCopyState] = useState<'idle' | 'copied' | 'failed'>('idle');

  useEffect(() => {
    let active = true;
    void fetchLinkMetadata(invoiceId)
      .then((result) => { if (active) setMetadata(result); })
      .catch((caught: unknown) => {
        if (active) setError(caught instanceof Error ? caught.message : 'โหลดสถานะลิงก์ไม่สำเร็จ');
      })
      .finally(() => { if (active) setIsLoading(false); });
    return () => { active = false; };
  }, [invoiceId]);

  async function reloadMetadata() {
    setIsLoading(true);
    try {
      setMetadata(await fetchLinkMetadata(invoiceId));
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'โหลดสถานะลิงก์ไม่สำเร็จ');
    } finally {
      setIsLoading(false);
    }
  }

  async function mutate(action: () => Promise<void>, fallback: string) {
    setIsMutating(true);
    setError(null);
    setMessage(null);
    setCopyState('idle');
    try {
      await action();
      await reloadMetadata();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : fallback);
    } finally {
      setIsMutating(false);
    }
  }

  async function handleGenerate() {
    const status = metadata?.status ?? 'NOT_CREATED';
    if (status !== 'NOT_CREATED' &&
        !window.confirm('สร้างลิงก์ใหม่จะทำให้ลิงก์เดิมใช้งานไม่ได้ ต้องการดำเนินการต่อหรือไม่?')) {
      return;
    }
    await mutate(async () => {
      setFreshPaymentUrl(await generateLink(invoiceId));
      setMessage('สร้างลิงก์ใหม่แล้ว คัดลอกลิงก์นี้ทันทีหากต้องการส่งให้ลูกค้า');
    }, 'สร้างลิงก์ชำระเงินไม่สำเร็จ');
  }

  async function handleCopy() {
    if (!freshPaymentUrl) {
      return;
    }

    try {
      await navigator.clipboard.writeText(freshPaymentUrl);
      setCopyState('copied');
      window.setTimeout(() => setCopyState('idle'), 2500);
    } catch {
      setCopyState('failed');
    }
  }

  async function handleRevoke() {
    if (!window.confirm('ยกเลิกลิงก์นี้หรือไม่? ลูกค้าจะเปิดลิงก์นี้ไม่ได้หลังยกเลิก')) {
      return;
    }
    setFreshPaymentUrl(null);
    await mutate(async () => {
      await revokeLink(invoiceId);
      setMessage('ยกเลิกลิงก์ชำระเงินแล้ว');
    }, 'ยกเลิกลิงก์ไม่สำเร็จ');
  }

  return {
    metadata, freshPaymentUrl, isLoading, isMutating, message, error, copyState,
    handleGenerate, handleCopy, handleRevoke,
  };
}
