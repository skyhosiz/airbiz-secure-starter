// RTE: Renders selected-customer service location and aircon unit fields.
// Boundary: dependent relation selects only; customer search and submit controls live elsewhere.
'use client';

import type { CreateJobFormState, CustomerRelationsState } from './create-job.types';
import type { getCreateJobDerivedOptions } from './create-job-options';

type CreateJobDerivedOptions = ReturnType<typeof getCreateJobDerivedOptions>;

type CreateJobRelationFieldsProps = {
  formState: CreateJobFormState;
  derived: CreateJobDerivedOptions;
  relationsState: CustomerRelationsState;
  onServiceLocationChange: (serviceLocationId: string) => void;
  onAirconUnitChange: (airconUnitId: string) => void;
};

export function CreateJobRelationFields({
  formState,
  derived,
  relationsState,
  onServiceLocationChange,
  onAirconUnitChange,
}: CreateJobRelationFieldsProps) {
  return (
    <>
      <div>
        <label htmlFor="jobServiceLocationId">ที่อยู่บริการ</label>
        <select
          id="jobServiceLocationId"
          value={formState.serviceLocationId}
          onChange={(event) => onServiceLocationChange(event.target.value)}
          disabled={derived.isServiceLocationDisabled || relationsState.isLoading || Boolean(relationsState.error)}
        >
          <option value="">
            {!formState.customerId
              ? 'เลือกลูกค้าก่อน'
              : relationsState.isLoading
                ? 'กำลังโหลดที่อยู่บริการ'
                : relationsState.error
                  ? 'โหลดที่อยู่บริการไม่สำเร็จ'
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
        {relationsState.error ? <p style={{ color: '#ffb4b4' }}>{relationsState.error}</p> : null}
        {formState.customerId && !relationsState.isLoading && !relationsState.error && !derived.hasServiceLocations ? (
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
    </>
  );
}
