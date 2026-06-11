'use client';

import { ChangeEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getJobStatusLabel, JOB_STATUSES, type JobStatusText } from '../shared/job-status';

type UpdateJobStatusFormProps = {
  jobId: string;
  currentStatus: string;
};

export function UpdateJobStatusForm({ jobId, currentStatus }: UpdateJobStatusFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleChange(event: ChangeEvent<HTMLSelectElement>) {
    const nextStatus = event.target.value as JobStatusText;
    setStatus(nextStatus);
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
      const response = await fetch(`${apiUrl}/jobs/${jobId}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status: nextStatus }),
      });
      const result = await response.json();

      if (!response.ok) {
        const responseMessage = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(responseMessage || 'เปลี่ยนสถานะไม่สำเร็จ');
      }

      setMessage(`อัปเดตเป็น ${getJobStatusLabel(result.status)} แล้ว`);
      router.refresh();
    } catch (caught) {
      setStatus(currentStatus);
      setError(caught instanceof Error ? caught.message : 'เปลี่ยนสถานะไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <div>
      <select value={status} onChange={handleChange} disabled={isSubmitting} aria-label={`เปลี่ยนสถานะงาน ${jobId}`}>
        {JOB_STATUSES.map((jobStatus) => (
          <option key={jobStatus} value={jobStatus}>
            {getJobStatusLabel(jobStatus)}
          </option>
        ))}
      </select>
      {message ? <div className="muted">{message}</div> : null}
      {error ? <div style={{ color: '#ffb4b4' }}>{error}</div> : null}
    </div>
  );
}
