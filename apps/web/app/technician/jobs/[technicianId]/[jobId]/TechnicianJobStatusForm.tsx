'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getJobStatusLabel, JOB_STATUSES, type JobStatusText } from '../../../../shared/job-status';
import { TechnicianCompletionEvidenceNote } from './TechnicianCompletionEvidenceNote';

type TechnicianJobStatusFormProps = {
  technicianId: string;
  jobId: string;
  currentStatus: string;
  hasTechnicianNotes: boolean;
  hasJobPhotos: boolean;
};

function getApiUrl() {
  const configuredApiUrl = process.env.NEXT_PUBLIC_API_URL;

  if (configuredApiUrl) {
    if (typeof window !== 'undefined') {
      try {
        const parsedApiUrl = new URL(configuredApiUrl);
        const browserHost = window.location.hostname;
        const apiHost = parsedApiUrl.hostname;
        const localhostMismatch =
          (apiHost === 'localhost' && browserHost === '127.0.0.1') ||
          (apiHost === '127.0.0.1' && browserHost === 'localhost');

        if (localhostMismatch) {
          parsedApiUrl.hostname = browserHost;
          return parsedApiUrl.toString().replace(/\/$/, '');
        }
      } catch {
        // Keep configured URL when parsing fails.
      }
    }

    return configuredApiUrl;
  }

  if (typeof window !== 'undefined') {
    return `${window.location.protocol}//${window.location.hostname}:4000`;
  }

  return 'http://localhost:4000';
}

export function TechnicianJobStatusForm({ technicianId, jobId, currentStatus, hasTechnicianNotes, hasJobPhotos }: TechnicianJobStatusFormProps) {
  const router = useRouter();
  const [status, setStatus] = useState(currentStatus as JobStatusText);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);
  const isCompleted = status === 'COMPLETED';

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const apiUrl = getApiUrl();
      const response = await fetch(`${apiUrl}/jobs/technician/${technicianId}/${jobId}/status`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ status }),
      });
      const result = await response.json();

      if (!response.ok) {
        const responseMessage = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(responseMessage || 'เปลี่ยนสถานะงานไม่สำเร็จ');
      }

      setStatus(result.status);
      setMessage(`เปลี่ยนสถานะเป็น ${getJobStatusLabel(result.status)} แล้ว`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'เปลี่ยนสถานะงานไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card technician-job-detail-card technician-job-detail-action technician-job-detail-status-form">
      <h2>สถานะงาน</h2>
      <label className="technician-job-detail-field">
        เปลี่ยนสถานะ
        <select className="technician-job-detail-control" value={status} onChange={(event) => setStatus(event.target.value as JobStatusText)} disabled={isSubmitting} data-testid="technician-status-select">
          {JOB_STATUSES.map((jobStatus) => (
            <option key={jobStatus} value={jobStatus}>
              {getJobStatusLabel(jobStatus)}
            </option>
          ))}
        </select>
      </label>
      <p className="muted technician-job-detail-helper">เลือก{getJobStatusLabel('COMPLETED')}เพื่อปิดงานนี้</p>
      {isCompleted ? (
        <TechnicianCompletionEvidenceNote hasTechnicianNotes={hasTechnicianNotes} hasJobPhotos={hasJobPhotos} />
      ) : null}
      {isCompleted ? <p className="muted technician-job-detail-helper">งานนี้ถูกปิดแล้ว</p> : null}
      <button className="technician-job-detail-submit" type="submit" disabled={isSubmitting} data-testid="technician-status-submit">
        {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกสถานะ'}
      </button>
      {message ? <p className="muted technician-job-detail-feedback">{message}</p> : null}
      {error ? <p className="technician-job-detail-error">{error}</p> : null}
    </form>
  );
}
