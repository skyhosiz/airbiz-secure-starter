'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type CreateJobResult = {
  id: string;
  serviceType: string;
  status: string;
};

export function CreateJobForm() {
  const router = useRouter();
  const [branchId, setBranchId] = useState('branch-test-001');
  const [customerId, setCustomerId] = useState('');
  const [serviceLocationId, setServiceLocationId] = useState('');
  const [technicianId, setTechnicianId] = useState('');
  const [serviceType, setServiceType] = useState('cleaning');
  const [scheduledStart, setScheduledStart] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<CreateJobResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSuccess(null);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
      const response = await fetch(`${apiUrl}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branchId,
          customerId,
          serviceLocationId,
          technicianId,
          serviceType,
          scheduledStart: new Date(scheduledStart).toISOString(),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const message = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(message || 'สร้างงานไม่สำเร็จ');
      }

      setSuccess({ id: result.id, serviceType: result.serviceType, status: result.status });
      setCustomerId('');
      setServiceLocationId('');
      setTechnicianId('');
      setServiceType('cleaning');
      setScheduledStart('');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'สร้างงานไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="card">
      <h2>เพิ่มงาน</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="jobBranchId">รหัสสาขา</label>
          <input id="jobBranchId" value={branchId} onChange={(event) => setBranchId(event.target.value)} required />
        </div>
        <div>
          <label htmlFor="jobCustomerId">รหัสลูกค้า</label>
          <input id="jobCustomerId" value={customerId} onChange={(event) => setCustomerId(event.target.value)} required />
        </div>
        <div>
          <label htmlFor="jobServiceLocationId">รหัสที่อยู่บริการ</label>
          <input
            id="jobServiceLocationId"
            value={serviceLocationId}
            onChange={(event) => setServiceLocationId(event.target.value)}
            required
          />
        </div>
        <div>
          <label htmlFor="jobTechnicianId">รหัสช่าง</label>
          <input id="jobTechnicianId" value={technicianId} onChange={(event) => setTechnicianId(event.target.value)} required />
        </div>
        <div>
          <label htmlFor="jobServiceType">ประเภทงาน</label>
          <input id="jobServiceType" value={serviceType} onChange={(event) => setServiceType(event.target.value)} required />
        </div>
        <div>
          <label htmlFor="jobScheduledStart">เวลานัด</label>
          <input
            id="jobScheduledStart"
            type="datetime-local"
            value={scheduledStart}
            onChange={(event) => setScheduledStart(event.target.value)}
            required
          />
        </div>
        <button className="button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกงาน'}
        </button>
      </form>
      {success ? (
        <p className="muted">
          สร้างงาน {success.serviceType} สำเร็จ (id: {success.id}, status: {success.status})
        </p>
      ) : null}
      {error ? <p style={{ color: '#ffb4b4' }}>{error}</p> : null}
    </section>
  );
}
