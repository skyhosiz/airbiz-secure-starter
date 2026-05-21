// RTE: Branch-scope assertions for jobs API auth E2E.
// Boundary: response checks only; no fixture setup or app behavior.
import { expect } from '@playwright/test';
import type {
  BranchARelations,
  BranchFixture,
  JobFormBootstrap,
  JobFormCustomerRelations,
  JobFormCustomerSearch,
  JobFormOptions,
} from './types';

export function expectFormOptionsScopedToBranch(
  options: JobFormOptions,
  branchA: BranchFixture,
  branchB: BranchFixture,
  branchId: string,
) {
  expect(options.customers.every((customer) => customer.branchId === branchId)).toBeTruthy();
  expect(options.customers.some((customer) => customer.id === branchA.customerId)).toBeTruthy();
  expect(options.customers.some((customer) => customer.id === branchB.customerId)).toBeFalsy();

  const customerIds = new Set(options.customers.map((customer) => customer.id));
  expect(options.serviceLocations.every((location) => customerIds.has(location.customerId))).toBeTruthy();
  expect(options.serviceLocations.some((location) => location.id === branchA.serviceLocationId)).toBeTruthy();
  expect(options.serviceLocations.some((location) => location.id === branchB.serviceLocationId)).toBeFalsy();
  expect(options.airconUnits.every((unit) => customerIds.has(unit.customerId))).toBeTruthy();
  expect(options.airconUnits.some((unit) => unit.id === branchA.airconUnitId)).toBeTruthy();
  expect(options.airconUnits.some((unit) => unit.id === branchB.airconUnitId)).toBeFalsy();
  expect(options.technicians.every((technician) => technician.id && technician.fullName)).toBeTruthy();
  expect(options.technicians.some((technician) => technician.id === branchA.technicianId)).toBeTruthy();
  expect(options.technicians.some((technician) => technician.id === branchB.technicianId)).toBeFalsy();
}

export function expectBranchBExcludedFromFormOptions(options: JobFormOptions, branchB: BranchFixture) {
  expect(options.customers.some((customer) => customer.id === branchB.customerId), 'form options must exclude Branch B customer').toBeFalsy();
  expect(
    options.serviceLocations.some((location) => location.id === branchB.serviceLocationId),
    'form options must exclude Branch B service location',
  ).toBeFalsy();
  expect(options.airconUnits.some((unit) => unit.id === branchB.airconUnitId), 'form options must exclude Branch B aircon unit').toBeFalsy();
  expect(options.technicians.some((technician) => technician.id === branchB.technicianId), 'form options must exclude Branch B technician').toBeFalsy();
}

export function expectBootstrapScopedToBranch(bootstrap: JobFormBootstrap, branchA: BranchFixture, branchB: BranchFixture) {
  expect(bootstrap.technicians.some((technician) => technician.id === branchA.technicianId)).toBeTruthy();
  expect(bootstrap.technicians.some((technician) => technician.id === branchB.technicianId)).toBeFalsy();
}

export function expectCustomerSearchScopedAndCapped(
  search: JobFormCustomerSearch,
  branchA: BranchFixture,
  branchB: BranchFixture,
) {
  expect(search.limit).toBe(20);
  expect(search.customers.length).toBeLessThanOrEqual(search.limit);
  expect(search.customers.every((customer) => customer.branchId === branchA.branchId)).toBeTruthy();
  expect(search.customers.some((customer) => customer.id === branchA.customerId)).toBeTruthy();
  expect(search.customers.some((customer) => customer.id === branchB.customerId)).toBeFalsy();
}

export function expectCustomerRelationsOnlySelectedCustomer(relations: JobFormCustomerRelations, branchA: BranchFixture) {
  expect(relations.serviceLocations.some((location) => location.id === branchA.serviceLocationId)).toBeTruthy();
  expect(relations.airconUnits.some((unit) => unit.id === branchA.airconUnitId)).toBeTruthy();
  expect(relations.serviceLocations.every((location) => location.customerId === branchA.customerId)).toBeTruthy();
  expect(relations.airconUnits.every((unit) => unit.customerId === branchA.customerId)).toBeTruthy();
}

export function selectBranchARelations(options: JobFormOptions, branchBFixture: BranchFixture): BranchARelations {
  const customers = options.customers.filter((customer) => customer.id !== branchBFixture.customerId);
  const customerIds = new Set(customers.map((customer) => customer.id));
  const serviceLocations = options.serviceLocations.filter(
    (location) => location.id !== branchBFixture.serviceLocationId && customerIds.has(location.customerId),
  );
  const customer = customers.find((candidate) => serviceLocations.some((location) => location.customerId === candidate.id));
  if (!customer) throw new Error('Branch B jobs regression requires a same-branch customer with a service location');

  const serviceLocation = serviceLocations.find((candidate) => candidate.customerId === customer.id);
  if (!serviceLocation) throw new Error('Branch B jobs regression requires a same-branch service location for the selected customer');

  const airconUnit = options.airconUnits.find(
    (candidate) => candidate.id !== branchBFixture.airconUnitId && candidate.customerId === customer.id && candidate.serviceLocationId === serviceLocation.id,
  );
  const technician = options.technicians.find((candidate) => candidate.id !== branchBFixture.technicianId);
  const relations: BranchARelations = { customerId: customer.id, serviceLocationId: serviceLocation.id };
  if (airconUnit) relations.airconUnitId = airconUnit.id;
  if (technician) relations.technicianId = technician.id;
  return relations;
}

export function expectBranchARelationsDoNotUseBranchB(relations: BranchARelations, branchBFixture: BranchFixture) {
  expect(relations.customerId === branchBFixture.customerId, 'selected Branch A customer must not be Branch B').toBeFalsy();
  expect(
    relations.serviceLocationId === branchBFixture.serviceLocationId,
    'selected Branch A service location must not be Branch B',
  ).toBeFalsy();
  if (relations.airconUnitId) expect(relations.airconUnitId === branchBFixture.airconUnitId, 'selected Branch A aircon unit must not be Branch B').toBeFalsy();
  if (relations.technicianId) expect(relations.technicianId === branchBFixture.technicianId, 'selected Branch A technician must not be Branch B').toBeFalsy();
}
