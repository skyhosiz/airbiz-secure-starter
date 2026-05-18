'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

const PHOTO_TYPES = ['BEFORE', 'AFTER', 'ISSUE', 'OTHER'] as const;

type PhotoType = (typeof PHOTO_TYPES)[number];

type TechnicianJobPhotoUploadFormProps = {
  technicianId: string;
  jobId: string;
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

function getEvidenceUploadErrorMessage(caught: unknown) {
  const fallback = 'อัปโหลดรูปหลักฐานหน้างานไม่สำเร็จ';

  if (!(caught instanceof Error)) {
    return fallback;
  }

  if (caught.message.includes('5 MB')) {
    return 'รูปหลักฐานหน้างานต้องมีขนาดไม่เกิน 5 MB';
  }

  if (caught.message.includes('image/jpeg') || caught.message.includes('image/png') || caught.message.includes('image/webp')) {
    return 'รูปหลักฐานหน้างานต้องเป็นไฟล์ JPG, PNG หรือ WebP';
  }

  return caught.message || fallback;
}

export function TechnicianJobPhotoUploadForm({ technicianId, jobId }: TechnicianJobPhotoUploadFormProps) {
  const router = useRouter();
  const [photoType, setPhotoType] = useState<PhotoType>('BEFORE');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    const form = event.currentTarget;
    const formData = new FormData(form);

    try {
      const apiUrl = getApiUrl();
      const response = await fetch(`${apiUrl}/jobs/technician/${technicianId}/${jobId}/photos`, {
        method: 'POST',
        credentials: 'include',
        body: formData,
      });
      const result = await response.json();

      if (!response.ok) {
        const responseMessage = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(responseMessage || 'อัปโหลดรูปหลักฐานหน้างานไม่สำเร็จ');
      }

      form.reset();
      setPhotoType('BEFORE');
      setMessage(`บันทึกรูปหลักฐานหน้างาน ${result.photoType} แล้ว`);
      router.refresh();
    } catch (caught) {
      setError(getEvidenceUploadErrorMessage(caught));
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card technician-job-detail-card technician-job-detail-action technician-job-detail-photo-upload">
      <h2>เพิ่มรูปหลักฐานหน้างาน</h2>
      <p className="muted technician-job-detail-helper">ใช้รูปนี้เป็นหลักฐานประกอบงานก่อนปิดงาน รองรับ JPG, PNG หรือ WebP ขนาดไม่เกิน 5 MB</p>
      <p className="muted technician-job-detail-helper">รอบนี้บันทึกเฉพาะ metadata และไฟล์ใน local dev storage ยังไม่มี production-safe media storage หรือ signed URL</p>
      <label className="technician-job-detail-field">
        ประเภทรูป
        <select
          className="technician-job-detail-control"
          name="photoType"
          value={photoType}
          onChange={(event) => setPhotoType(event.target.value as PhotoType)}
          disabled={isSubmitting}
          data-testid="technician-photo-type-select"
        >
          {PHOTO_TYPES.map((type) => (
            <option key={type} value={type}>
              {type}
            </option>
          ))}
        </select>
      </label>
      <label className="technician-job-detail-field">
        ไฟล์รูป
        <input
          className="technician-job-detail-control"
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          disabled={isSubmitting}
          data-testid="technician-photo-file-input"
        />
      </label>
      <button className="technician-job-detail-submit" type="submit" disabled={isSubmitting} data-testid="technician-photo-submit">
        {isSubmitting ? 'กำลังอัปโหลด...' : 'อัปโหลดรูปหลักฐาน'}
      </button>
      {message ? <p className="muted technician-job-detail-feedback">{message}</p> : null}
      {error ? <p className="technician-job-detail-error">{error}</p> : null}
    </form>
  );
}
