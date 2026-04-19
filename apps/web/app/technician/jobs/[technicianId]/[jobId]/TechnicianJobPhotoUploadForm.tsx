'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

const PHOTO_TYPES = ['BEFORE', 'AFTER', 'ISSUE', 'OTHER'] as const;

type PhotoType = (typeof PHOTO_TYPES)[number];

type TechnicianJobPhotoUploadFormProps = {
  technicianId: string;
  jobId: string;
};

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
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
      const response = await fetch(`${apiUrl}/jobs/technician/${technicianId}/${jobId}/photos`, {
        method: 'POST',
        body: formData,
      });
      const result = await response.json();

      if (!response.ok) {
        const responseMessage = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(responseMessage || 'อัปโหลดรูปหน้างานไม่สำเร็จ');
      }

      form.reset();
      setPhotoType('BEFORE');
      setMessage(`บันทึกรูป ${result.photoType} แล้ว`);
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'อัปโหลดรูปหน้างานไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} className="card">
      <h2>เพิ่มรูปหน้างาน</h2>
      <p className="muted">รอบนี้บันทึกเฉพาะ metadata และไฟล์ใน local dev storage ยังไม่มี preview หรือ signed URL</p>
      <label>
        ประเภทรูป
        <select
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
      <label>
        ไฟล์รูป
        <input
          name="photo"
          type="file"
          accept="image/jpeg,image/png,image/webp"
          required
          disabled={isSubmitting}
          data-testid="technician-photo-file-input"
        />
      </label>
      <button type="submit" disabled={isSubmitting} data-testid="technician-photo-submit">
        {isSubmitting ? 'กำลังอัปโหลด...' : 'อัปโหลดรูป'}
      </button>
      {message ? <p className="muted">{message}</p> : null}
      {error ? <p style={{ color: '#ffb4b4' }}>{error}</p> : null}
    </form>
  );
}
