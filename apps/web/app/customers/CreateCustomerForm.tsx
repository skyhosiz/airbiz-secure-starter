'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCustomersBrowserApiUrl } from './customers-api-url';

type CreateCustomerResult = {
  id: string;
  fullName: string;
};

export function CreateCustomerForm() {
  const router = useRouter();
  const [branchId, setBranchId] = useState('branch-test-001');
  const [fullName, setFullName] = useState('');
  const [phone, setPhone] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<CreateCustomerResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setSuccess(null);
    setError(null);

    try {
      const response = await fetch(`${getCustomersBrowserApiUrl()}/customers`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          branchId,
          fullName,
          phone,
          notes: notes.trim() ? notes : undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const message = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(message || 'สร้างลูกค้าไม่สำเร็จ');
      }

      setSuccess({ id: result.id, fullName: result.fullName });
      setFullName('');
      setPhone('');
      setNotes('');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'สร้างลูกค้าไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="card">
      <h2>เพิ่มลูกค้า</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="branchId">รหัสสาขา</label>
          <input id="branchId" value={branchId} onChange={(event) => setBranchId(event.target.value)} required />
        </div>
        <div>
          <label htmlFor="fullName">ชื่อลูกค้า</label>
          <input id="fullName" value={fullName} onChange={(event) => setFullName(event.target.value)} required />
        </div>
        <div>
          <label htmlFor="phone">เบอร์โทร</label>
          <input id="phone" value={phone} onChange={(event) => setPhone(event.target.value)} required />
        </div>
        <div>
          <label htmlFor="notes">หมายเหตุ</label>
          <textarea id="notes" value={notes} onChange={(event) => setNotes(event.target.value)} />
        </div>
        <button className="button" type="submit" disabled={isSubmitting}>
          {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกลูกค้า'}
        </button>
      </form>
      {success ? (
        <p className="muted">สร้างลูกค้า {success.fullName} สำเร็จ (id: {success.id})</p>
      ) : null}
      {error ? <p style={{ color: '#ffb4b4' }}>{error}</p> : null}
    </section>
  );
}
