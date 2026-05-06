'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type TechnicianJobNotesFormProps = {
  technicianId: string;
  jobId: string;
  initialNotes: string | null;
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

export function TechnicianJobNotesForm({ technicianId, jobId, initialNotes }: TechnicianJobNotesFormProps) {
  const router = useRouter();
  const [technicianNotes, setTechnicianNotes] = useState(initialNotes ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const apiUrl = getApiUrl();
      const response = await fetch(`${apiUrl}/jobs/technician/${technicianId}/${jobId}/notes`, {
        method: 'PATCH',
        credentials: 'include',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ technicianNotes }),
      });
      const result = await response.json();

      if (!response.ok) {
        const responseMessage = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(responseMessage || 'บันทึกโน้ตช่างไม่สำเร็จ');
      }

      setTechnicianNotes(result.technicianNotes ?? '');
      setMessage('บันทึกโน้ตช่างแล้ว');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'บันทึกโน้ตช่างไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card technician-job-detail-card technician-job-detail-action technician-job-detail-notes-form">
      <h2>โน้ตช่าง</h2>
      <label className="technician-job-detail-field">
        บันทึกเพิ่มเติม
        <textarea
          className="technician-job-detail-control technician-job-detail-textarea"
          data-testid="technician-notes-textarea"
          value={technicianNotes}
          onChange={(event) => setTechnicianNotes(event.target.value)}
          rows={5}
          placeholder="เช่น อาการที่พบ อะไหล่ที่ควรเตรียม หรือข้อควรระวัง"
          disabled={isSubmitting}
        />
      </label>
      <button className="technician-job-detail-submit" type="submit" disabled={isSubmitting} data-testid="technician-notes-submit">
        {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกโน้ต'}
      </button>
      {message ? <p className="muted technician-job-detail-feedback">{message}</p> : null}
      {error ? <p className="technician-job-detail-error">{error}</p> : null}
    </form>
  );
}
