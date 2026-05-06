'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type AirconUnitForEdit = {
  id: string;
  brand: string | null;
  model: string | null;
  serialNumber: string | null;
  btu: number | null;
  notes: string | null;
};

type EditAirconUnitFormProps = {
  customerId: string;
  unit: AirconUnitForEdit;
};

function optionalText(value: string) {
  const trimmed = value.trim();
  return trimmed ? trimmed : '';
}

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

export function EditAirconUnitForm({ customerId, unit }: EditAirconUnitFormProps) {
  const router = useRouter();
  const [brand, setBrand] = useState(unit.brand ?? '');
  const [model, setModel] = useState(unit.model ?? '');
  const [serialNumber, setSerialNumber] = useState(unit.serialNumber ?? '');
  const [btu, setBtu] = useState(unit.btu ? String(unit.btu) : '');
  const [notes, setNotes] = useState(unit.notes ?? '');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [message, setMessage] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const isBtuValid = !btu.trim() || /^[1-9]\d*$/.test(btu.trim());

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isBtuValid) {
      setMessage(null);
      setError('BTU ต้องเป็นจำนวนเต็มบวก');
      return;
    }

    setIsSubmitting(true);
    setMessage(null);
    setError(null);

    try {
      const apiUrl = getApiUrl();
      const response = await fetch(`${apiUrl}/customers/${customerId}/aircon-units/${unit.id}`, {
        method: 'PATCH',
        headers: { 'Content-Type': 'application/json' },
        credentials: 'include',
        body: JSON.stringify({
          brand: optionalText(brand),
          model: optionalText(model),
          serialNumber: optionalText(serialNumber),
          btu: optionalText(btu),
          notes: optionalText(notes),
        }),
      });

      const result = await response.json();

      if (!response.ok) {
        const responseMessage = Array.isArray(result.message) ? result.message.join(', ') : result.message;
        throw new Error(responseMessage || 'แก้ไขเครื่องแอร์ไม่สำเร็จ');
      }

      setMessage('บันทึกการแก้ไขเครื่องแอร์แล้ว');
      router.refresh();
    } catch (caught) {
      setError(caught instanceof Error ? caught.message : 'แก้ไขเครื่องแอร์ไม่สำเร็จ');
    } finally {
      setIsSubmitting(false);
    }
  }

  return (
    <form onSubmit={handleSubmit} style={{ marginTop: '12px' }}>
      <div>
        <label htmlFor={`airconUnitBrand-${unit.id}`}>ยี่ห้อ</label>
        <input id={`airconUnitBrand-${unit.id}`} value={brand} onChange={(event) => setBrand(event.target.value)} />
      </div>
      <div>
        <label htmlFor={`airconUnitModel-${unit.id}`}>รุ่น</label>
        <input id={`airconUnitModel-${unit.id}`} value={model} onChange={(event) => setModel(event.target.value)} />
      </div>
      <div>
        <label htmlFor={`airconUnitSerialNumber-${unit.id}`}>Serial number</label>
        <input
          id={`airconUnitSerialNumber-${unit.id}`}
          value={serialNumber}
          onChange={(event) => setSerialNumber(event.target.value)}
        />
      </div>
      <div>
        <label htmlFor={`airconUnitBtu-${unit.id}`}>BTU</label>
        <input
          id={`airconUnitBtu-${unit.id}`}
          inputMode="numeric"
          value={btu}
          onChange={(event) => setBtu(event.target.value)}
        />
        {!isBtuValid ? <p style={{ color: '#ffb4b4' }}>BTU ต้องเป็นจำนวนเต็มบวก</p> : null}
      </div>
      <div>
        <label htmlFor={`airconUnitNotes-${unit.id}`}>หมายเหตุ</label>
        <textarea id={`airconUnitNotes-${unit.id}`} value={notes} onChange={(event) => setNotes(event.target.value)} />
      </div>
      <button className="button" type="submit" disabled={isSubmitting || !isBtuValid}>
        {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกการแก้ไข'}
      </button>
      {message ? <p className="muted">{message}</p> : null}
      {error ? <p style={{ color: '#ffb4b4' }}>{error}</p> : null}
    </form>
  );
}
