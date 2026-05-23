'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';
import { getCustomersBrowserApiUrl } from '../customers-api-url';

type ServiceLocationOption = {
  id: string;
  label: string;
};

type CreateAirconUnitResult = {
  id: string;
  brand: string | null;
  model: string | null;
};

type CreateAirconUnitFormProps = {
  customerId: string;
  serviceLocations: ServiceLocationOption[];
};

function optionalText(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed : undefined;
}

export function CreateAirconUnitForm({ customerId, serviceLocations }: CreateAirconUnitFormProps) {
  const router = useRouter();
  const [serviceLocationId, setServiceLocationId] = useState(serviceLocations[0]?.id ?? '');
  const [brand, setBrand] = useState('');
  const [model, setModel] = useState('');
  const [serialNumber, setSerialNumber] = useState('');
  const [btu, setBtu] = useState('');
  const [notes, setNotes] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<CreateAirconUnitResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const hasServiceLocations = serviceLocations.length > 0;
  const isBtuValid = !btu.trim() || /^[1-9]\d*$/.test(btu.trim());
  const isFormComplete = Boolean(serviceLocationId && isBtuValid);

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormComplete) {
      setSuccess(null);
      setError('กรุณาเลือกที่อยู่บริการ และกรอก BTU เป็นจำนวนเต็มบวกถ้ามีค่า');
      return;
    }

    setIsSubmitting(true);
    setSuccess(null);
    setError(null);

    try {
      const response = await fetch(`${getCustomersBrowserApiUrl()}/customers/${customerId}/aircon-units`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          serviceLocationId,
          brand: optionalText(brand),
          model: optionalText(model),
          serialNumber: optionalText(serialNumber),
          btu: optionalText(btu),
          notes: optionalText(notes),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const message = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(message || 'สร้างเครื่องแอร์ไม่สำเร็จ');
      }

      setSuccess({ id: result.id, brand: result.brand, model: result.model });
      setBrand('');
      setModel('');
      setSerialNumber('');
      setBtu('');
      setNotes('');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'สร้างเครื่องแอร์ไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <section className="card">
      <h2>เพิ่มเครื่องแอร์</h2>
      {!hasServiceLocations ? (
        <p className="muted">ลูกค้าต้องมีที่อยู่บริการก่อนจึงจะเพิ่มเครื่องแอร์ได้</p>
      ) : (
        <form onSubmit={handleSubmit}>
          <div>
            <label htmlFor="airconUnitServiceLocationId">ที่อยู่บริการ</label>
            <select
              id="airconUnitServiceLocationId"
              value={serviceLocationId}
              onChange={(event) => setServiceLocationId(event.target.value)}
              required
            >
              {serviceLocations.map((location) => (
                <option key={location.id} value={location.id}>
                  {location.label}
                </option>
              ))}
            </select>
          </div>
          <div>
            <label htmlFor="airconUnitBrand">ยี่ห้อ</label>
            <input id="airconUnitBrand" value={brand} onChange={(event) => setBrand(event.target.value)} />
          </div>
          <div>
            <label htmlFor="airconUnitModel">รุ่น</label>
            <input id="airconUnitModel" value={model} onChange={(event) => setModel(event.target.value)} />
          </div>
          <div>
            <label htmlFor="airconUnitSerialNumber">Serial number</label>
            <input
              id="airconUnitSerialNumber"
              value={serialNumber}
              onChange={(event) => setSerialNumber(event.target.value)}
            />
          </div>
          <div>
            <label htmlFor="airconUnitBtu">BTU</label>
            <input
              id="airconUnitBtu"
              inputMode="numeric"
              value={btu}
              onChange={(event) => setBtu(event.target.value)}
            />
            {!isBtuValid ? <p style={{ color: '#ffb4b4' }}>BTU ต้องเป็นจำนวนเต็มบวก</p> : null}
          </div>
          <div>
            <label htmlFor="airconUnitNotes">หมายเหตุ</label>
            <textarea id="airconUnitNotes" value={notes} onChange={(event) => setNotes(event.target.value)} />
          </div>
          <button className="button" type="submit" disabled={isSubmitting || !isFormComplete}>
            {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกเครื่องแอร์'}
          </button>
        </form>
      )}
      {success ? (
        <p className="muted">
          สร้างเครื่องแอร์ {[success.brand, success.model].filter(Boolean).join(' ') || success.id} สำเร็จ
        </p>
      ) : null}
      {error ? <p style={{ color: '#ffb4b4' }}>{error}</p> : null}
    </section>
  );
}
