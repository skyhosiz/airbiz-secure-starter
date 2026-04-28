'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type CustomerOption = {
  id: string;
  fullName: string;
  phone: string;
};

type CreateServiceLocationResult = {
  id: string;
  label: string;
};

type CreateServiceLocationFormProps = {
  customers: CustomerOption[];
};

export function CreateServiceLocationForm({ customers }: CreateServiceLocationFormProps) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState('');
  const [label, setLabel] = useState('');
  const [addressLine1, setAddressLine1] = useState('');
  const [addressLine2, setAddressLine2] = useState('');
  const [district, setDistrict] = useState('');
  const [province, setProvince] = useState('');
  const [postalCode, setPostalCode] = useState('');
  const [latitude, setLatitude] = useState('');
  const [longitude, setLongitude] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<CreateServiceLocationResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isFormComplete = Boolean(
    customerId && label.trim() && addressLine1.trim() && district.trim() && province.trim() && postalCode.trim(),
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormComplete) {
      setSuccess(null);
      setError('กรุณาเลือกและกรอกข้อมูลที่อยู่บริการให้ครบก่อนบันทึก');
      return;
    }

    setIsSubmitting(true);
    setSuccess(null);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
      const response = await fetch(`${apiUrl}/customers/${customerId}/service-locations`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          label,
          addressLine1,
          addressLine2: addressLine2.trim() ? addressLine2 : undefined,
          district,
          province,
          postalCode,
          latitude: latitude.trim() ? latitude : undefined,
          longitude: longitude.trim() ? longitude : undefined,
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const message = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(message || 'สร้างที่อยู่บริการไม่สำเร็จ');
      }

      setSuccess({ id: result.id, label: result.label });
      setLabel('');
      setAddressLine1('');
      setAddressLine2('');
      setDistrict('');
      setProvince('');
      setPostalCode('');
      setLatitude('');
      setLongitude('');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'สร้างที่อยู่บริการไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="card">
      <h2>เพิ่มที่อยู่บริการ</h2>
      <form onSubmit={handleSubmit}>
        <div>
          <label htmlFor="serviceLocationCustomerId">ลูกค้า</label>
          <select
            id="serviceLocationCustomerId"
            value={customerId}
            onChange={(event) => setCustomerId(event.target.value)}
            disabled={customers.length === 0}
          >
            <option value="">{customers.length === 0 ? 'ยังไม่มีลูกค้า' : 'เลือกลูกค้า'}</option>
            {customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.fullName} ({customer.phone})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="serviceLocationLabel">ชื่อสถานที่</label>
          <input id="serviceLocationLabel" value={label} onChange={(event) => setLabel(event.target.value)} />
        </div>
        <div>
          <label htmlFor="serviceLocationAddressLine1">ที่อยู่บรรทัดแรก</label>
          <input
            id="serviceLocationAddressLine1"
            value={addressLine1}
            onChange={(event) => setAddressLine1(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="serviceLocationAddressLine2">ที่อยู่บรรทัดสอง</label>
          <input
            id="serviceLocationAddressLine2"
            value={addressLine2}
            onChange={(event) => setAddressLine2(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="serviceLocationDistrict">เขต/อำเภอ</label>
          <input id="serviceLocationDistrict" value={district} onChange={(event) => setDistrict(event.target.value)} />
        </div>
        <div>
          <label htmlFor="serviceLocationProvince">จังหวัด</label>
          <input id="serviceLocationProvince" value={province} onChange={(event) => setProvince(event.target.value)} />
        </div>
        <div>
          <label htmlFor="serviceLocationPostalCode">รหัสไปรษณีย์</label>
          <input
            id="serviceLocationPostalCode"
            value={postalCode}
            onChange={(event) => setPostalCode(event.target.value)}
          />
        </div>
        <div>
          <label htmlFor="serviceLocationLatitude">ละติจูด</label>
          <input id="serviceLocationLatitude" value={latitude} onChange={(event) => setLatitude(event.target.value)} />
        </div>
        <div>
          <label htmlFor="serviceLocationLongitude">ลองจิจูด</label>
          <input
            id="serviceLocationLongitude"
            value={longitude}
            onChange={(event) => setLongitude(event.target.value)}
          />
        </div>
        <button className="button" type="submit" disabled={isSubmitting || !isFormComplete}>
          {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกที่อยู่บริการ'}
        </button>
      </form>
      {success ? (
        <p className="muted">
          สร้างที่อยู่บริการ {success.label} สำเร็จ (id: {success.id}) จากนั้นไปสร้างงานต่อได้ที่ <a href="/jobs">หน้า Jobs</a>
        </p>
      ) : null}
      {error ? <p style={{ color: '#ffb4b4' }}>{error}</p> : null}
    </section>
  );
}
