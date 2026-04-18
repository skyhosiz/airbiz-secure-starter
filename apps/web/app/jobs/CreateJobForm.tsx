'use client';

import { FormEvent, useState } from 'react';
import { useRouter } from 'next/navigation';

type CreateJobResult = {
  id: string;
  serviceType: string;
  status: string;
};

type JobFormOptions = {
  customers: Array<{
    id: string;
    branchId: string;
    fullName: string;
    phone: string;
  }>;
  serviceLocations: Array<{
    id: string;
    customerId: string;
    label: string;
    addressLine1: string;
  }>;
  airconUnits: Array<{
    id: string;
    customerId: string;
    serviceLocationId: string;
    brand: string | null;
    model: string | null;
    serialNumber: string | null;
    btu: number | null;
  }>;
  technicians: Array<{
    id: string;
    fullName: string;
  }>;
};

type CreateJobFormProps = {
  options: JobFormOptions;
};

export function CreateJobForm({ options }: CreateJobFormProps) {
  const router = useRouter();
  const [customerId, setCustomerId] = useState('');
  const [serviceLocationId, setServiceLocationId] = useState('');
  const [airconUnitId, setAirconUnitId] = useState('');
  const [technicianId, setTechnicianId] = useState('');
  const [serviceType, setServiceType] = useState('cleaning');
  const [scheduledStart, setScheduledStart] = useState('');
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [success, setSuccess] = useState<CreateJobResult | null>(null);
  const [error, setError] = useState<string | null>(null);

  const selectedCustomer = options.customers.find((customer) => customer.id === customerId);
  const serviceLocations = options.serviceLocations.filter((location) => location.customerId === customerId);
  const airconUnits = options.airconUnits.filter(
    (unit) => unit.customerId === customerId && unit.serviceLocationId === serviceLocationId,
  );
  const hasSelectedCustomer = Boolean(customerId);
  const hasServiceLocations = serviceLocations.length > 0;
  const hasSelectedServiceLocation = Boolean(serviceLocationId);
  const hasAirconUnits = airconUnits.length > 0;
  const isServiceLocationDisabled = !hasSelectedCustomer || !hasServiceLocations;
  const isFormComplete = Boolean(
    selectedCustomer?.branchId && customerId && serviceLocationId && technicianId && serviceType.trim() && scheduledStart,
  );

  async function handleSubmit(event: FormEvent<HTMLFormElement>) {
    event.preventDefault();
    if (!isFormComplete) {
      setSuccess(null);
      setError('กรุณาเลือกข้อมูลให้ครบก่อนบันทึกงาน');
      return;
    }

    setIsSubmitting(true);
    setSuccess(null);
    setError(null);

    try {
      const apiUrl = process.env.NEXT_PUBLIC_API_URL ?? 'http://localhost:4000';
      const response = await fetch(`${apiUrl}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({
          branchId: selectedCustomer?.branchId,
          customerId,
          serviceLocationId,
          airconUnitId: airconUnitId || undefined,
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
      setAirconUnitId('');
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
          <label htmlFor="jobCustomerId">ลูกค้า</label>
          <select
            id="jobCustomerId"
            value={customerId}
            onChange={(event) => {
              setCustomerId(event.target.value);
              setServiceLocationId('');
              setAirconUnitId('');
            }}
            required
          >
            <option value="">เลือกลูกค้า</option>
            {options.customers.map((customer) => (
              <option key={customer.id} value={customer.id}>
                {customer.fullName} ({customer.phone})
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="jobServiceLocationId">ที่อยู่บริการ</label>
          <select
            id="jobServiceLocationId"
            value={serviceLocationId}
            onChange={(event) => {
              setServiceLocationId(event.target.value);
              setAirconUnitId('');
            }}
            disabled={isServiceLocationDisabled}
          >
            <option value="">
              {!customerId ? 'เลือกลูกค้าก่อน' : hasServiceLocations ? 'เลือกที่อยู่บริการ' : 'ลูกค้านี้ยังไม่มีที่อยู่บริการ'}
            </option>
            {serviceLocations.map((location) => (
              <option key={location.id} value={location.id}>
                {location.label} - {location.addressLine1}
              </option>
            ))}
          </select>
          {customerId && !hasServiceLocations ? (
            <p className="muted">ลูกค้านี้ยังไม่มีที่อยู่บริการ จึงยังสร้างงานไม่ได้</p>
          ) : null}
        </div>
        <div>
          <label htmlFor="jobAirconUnitId">เครื่องแอร์</label>
          <select
            id="jobAirconUnitId"
            value={airconUnitId}
            onChange={(event) => setAirconUnitId(event.target.value)}
            disabled={!hasSelectedServiceLocation || !hasAirconUnits}
          >
            <option value="">
              {!hasSelectedServiceLocation
                ? 'เลือกที่อยู่บริการก่อน'
                : hasAirconUnits
                  ? 'ไม่ระบุเครื่องแอร์'
                  : 'ที่อยู่นี้ยังไม่มีเครื่องแอร์'}
            </option>
            {airconUnits.map((unit) => (
              <option key={unit.id} value={unit.id}>
                {[unit.brand, unit.model].filter(Boolean).join(' ') || unit.serialNumber || unit.id}
                {unit.btu ? ` (${unit.btu} BTU)` : ''}
              </option>
            ))}
          </select>
        </div>
        <div>
          <label htmlFor="jobTechnicianId">ช่าง</label>
          <select id="jobTechnicianId" value={technicianId} onChange={(event) => setTechnicianId(event.target.value)} required>
            <option value="">เลือกช่าง</option>
            {options.technicians.map((technician) => (
              <option key={technician.id} value={technician.id}>
                {technician.fullName}
              </option>
            ))}
          </select>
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
        <button className="button" type="submit" disabled={isSubmitting || !isFormComplete}>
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
