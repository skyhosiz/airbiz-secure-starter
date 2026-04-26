// RTE: Renders create-job form fields for the jobs route.
// Boundary: presentation-only; receives state, derived options, and callbacks without fetching or refreshing.
'use client';

import type { FormEvent } from 'react';
import type { CreateJobFormState, JobFormOptions } from './create-job.types';
import type { getCreateJobDerivedOptions } from './create-job-options';

type CreateJobDerivedOptions = ReturnType<typeof getCreateJobDerivedOptions>;

type CreateJobFormFieldsProps = {
  options: JobFormOptions;
  formState: CreateJobFormState;
  derived: CreateJobDerivedOptions;
  isSubmitting: boolean;
  onSubmit: (event: FormEvent<HTMLFormElement>) => void;
  onCustomerChange: (customerId: string) => void;
  onServiceLocationChange: (serviceLocationId: string) => void;
  onAirconUnitChange: (airconUnitId: string) => void;
  onTechnicianChange: (technicianId: string) => void;
  onServiceTypeChange: (serviceType: string) => void;
  onScheduledStartChange: (scheduledStart: string) => void;
};

export function CreateJobFormFields({
  options,
  formState,
  derived,
  isSubmitting,
  onSubmit,
  onCustomerChange,
  onServiceLocationChange,
  onAirconUnitChange,
  onTechnicianChange,
  onServiceTypeChange,
  onScheduledStartChange,
}: CreateJobFormFieldsProps) {
  return (
    <form onSubmit={onSubmit}>
      <div>
        <label htmlFor="jobCustomerId">ลูกค้า</label>
        <select
          id="jobCustomerId"
          value={formState.customerId}
          onChange={(event) => onCustomerChange(event.target.value)}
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
          value={formState.serviceLocationId}
          onChange={(event) => onServiceLocationChange(event.target.value)}
          disabled={derived.isServiceLocationDisabled}
        >
          <option value="">
            {!formState.customerId
              ? 'เลือกลูกค้าก่อน'
              : derived.hasServiceLocations
                ? 'เลือกที่อยู่บริการ'
                : 'ลูกค้านี้ยังไม่มีที่อยู่บริการ'}
          </option>
          {derived.serviceLocations.map((location) => (
            <option key={location.id} value={location.id}>
              {location.label} - {location.addressLine1}
            </option>
          ))}
        </select>
        {formState.customerId && !derived.hasServiceLocations ? (
          <p className="muted">ลูกค้านี้ยังไม่มีที่อยู่บริการ จึงยังสร้างงานไม่ได้</p>
        ) : null}
      </div>
      <div>
        <label htmlFor="jobAirconUnitId">เครื่องแอร์</label>
        <select
          id="jobAirconUnitId"
          value={formState.airconUnitId}
          onChange={(event) => onAirconUnitChange(event.target.value)}
          disabled={!derived.hasSelectedServiceLocation || !derived.hasAirconUnits}
        >
          <option value="">
            {!derived.hasSelectedServiceLocation
              ? 'เลือกที่อยู่บริการก่อน'
              : derived.hasAirconUnits
                ? 'ไม่ระบุเครื่องแอร์'
                : 'ที่อยู่นี้ยังไม่มีเครื่องแอร์'}
          </option>
          {derived.airconUnits.map((unit) => (
            <option key={unit.id} value={unit.id}>
              {[unit.brand, unit.model].filter(Boolean).join(' ') || unit.serialNumber || unit.id}
              {unit.btu ? ` (${unit.btu} BTU)` : ''}
            </option>
          ))}
        </select>
      </div>
      <div>
        <label htmlFor="jobTechnicianId">ช่าง</label>
        <select
          id="jobTechnicianId"
          value={formState.technicianId}
          onChange={(event) => onTechnicianChange(event.target.value)}
          required
        >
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
        <input
          id="jobServiceType"
          value={formState.serviceType}
          onChange={(event) => onServiceTypeChange(event.target.value)}
          required
        />
      </div>
      <div>
        <label htmlFor="jobScheduledStart">เวลานัด</label>
        <input
          id="jobScheduledStart"
          type="datetime-local"
          value={formState.scheduledStart}
          onChange={(event) => onScheduledStartChange(event.target.value)}
          required
        />
      </div>
      <button className="button" type="submit" disabled={isSubmitting || !derived.isFormComplete}>
        {isSubmitting ? 'กำลังบันทึก...' : 'บันทึกงาน'}
      </button>
    </form>
  );
}
