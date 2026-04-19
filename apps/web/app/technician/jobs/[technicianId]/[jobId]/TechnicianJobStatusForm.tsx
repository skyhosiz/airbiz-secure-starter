'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

const JOB_STATUSES = ['SCHEDULED', 'EN_ROUTE', 'IN_PROGRESS', 'COMPLETED', 'CANCELLED'] as const;

type JobStatus = (typeof JOB_STATUSES)[number];

type TechnicianJobStatusFormProps = {
  technicianId: string;
  jobId: string;
  currentStatus: string;
};

export function TechnicianJobStatusForm({ technicianId, jobId, currentStatus }: TechnicianJobStatusFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus as JobStatus);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isCompleted = currentStatus === 'COMPLETED' || status === 'COMPLETED';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
      const response = await fetch(`${apiUrl}/jobs/technician/${technicianId}/${jobId}/status`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();

      if (!response.ok) {
        const responseMessage = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(responseMessage || 'เปลี่ยนสถานะงานไม่สำเร็จ');
      }

      setStatus(result.status);
      setMessage(`เปลี่ยนสถานะเป็น ${result.status} แล้ว`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'เปลี่ยนสถานะงานไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <h2>สถานะงาน</h2>
      <label>
        เปลี่ยนสถานะ
        <select
          value={status}
          onChange={(event) => setStatus(event.target.value as JobStatus)}
          disabled={isSubmitting}
          data-testid="technician-status-select"
        >
          {JOB_STATUSES.map((jobStatus) => (
            <option key={jobStatus} value={jobStatus}>
              {jobStatus}
            </option>
          ))}
        </select>
      </label>
      <p className="muted">เลือก COMPLETED เพื่อปิดงานนี้</p>
      {isCompleted ? <p className="muted">งานนี้ถูกปิดแล้ว</p> : null}
      <button type="submit" disabled={isSubmitting} data-testid="technician-status-submit">
        {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกสถานะ'}
      </button>
      {message ? <p className="muted">{message}</p> : null}
      {error ? <p style={{ color: '#ffb4b4' }}>{error}</p> : null}
    </form>
  );
}
