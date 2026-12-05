import type { PublicPaymentLinkMetadata } from './types';

type PublicPaymentLinkStatus = PublicPaymentLinkMetadata['status'];
type PaymentIntentStatus = NonNullable<PublicPaymentLinkMetadata['paymentIntent']>['status'];

export function formatDateTime(value: string | null) {
  if (!value) {
    return '-';
  }

  try {
    return new Intl.DateTimeFormat('th-TH', {
      dateStyle: 'medium',
      timeStyle: 'short',
    }).format(new Date(value));
  } catch {
    return value;
  }
}

export function formatMoney(value: string) {
  const parsedValue = Number(value);

  if (!Number.isFinite(parsedValue)) {
    return value;
  }

  return new Intl.NumberFormat('th-TH', {
    minimumFractionDigits: 2,
    maximumFractionDigits: 2,
  }).format(parsedValue);
}

export function statusLabel(status: PublicPaymentLinkStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'เปิดใช้งาน';
    case 'EXPIRED':
      return 'หมดอายุ';
    case 'REVOKED':
      return 'ยกเลิกแล้ว';
    case 'NOT_CREATED':
    default:
      return 'ยังไม่มีลิงก์';
  }
}

export function paymentIntentStatusLabel(status: PaymentIntentStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'ACTIVE';
    case 'EXPIRED':
      return 'EXPIRED';
    case 'CANCELLED':
      return 'CANCELLED';
    default:
      return status;
  }
}

export function paymentIntentStatusNote(status: PaymentIntentStatus) {
  switch (status) {
    case 'ACTIVE':
      return 'เลขอ้างอิงที่คาดหวังสำหรับการชำระเงิน ไม่ใช่หลักฐานว่าเงินเข้าแล้ว';
    case 'EXPIRED':
      return 'ช่วงเวลาที่คาดว่าจะชำระหมดอายุ ไม่ได้แปลว่าชำระล้มเหลว';
    case 'CANCELLED':
      return 'ลิงก์/คำขอชำระเงินถูกยกเลิก ไม่ใช่การปฏิเสธสลิป';
    default:
      return '';
  }
}
