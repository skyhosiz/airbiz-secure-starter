type PublicPaymentLinkStatus = 'NOT_CREATED' | 'ACTIVE' | 'EXPIRED' | 'REVOKED';
type PaymentIntentStatus = 'ACTIVE' | 'EXPIRED' | 'CANCELLED';

type PublicPaymentIntentMetadata = {
  status: PaymentIntentStatus;
  reference: string;
  expectedAmount: string;
  currency: string;
  expiresAt: string;
};

export type PublicPaymentLinkMetadata = {
  enabled: boolean;
  status: PublicPaymentLinkStatus;
  createdAt: string | null;
  expiresAt: string | null;
  revokedAt: string | null;
  paymentIntent?: PublicPaymentIntentMetadata | null;
};

export type PublicPaymentLinkGenerateResponse = {
  token: string;
  publicPath: string;
  publicUrl: string | null;
  expiresAt: string;
};
