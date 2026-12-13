// RTE: Owns bounded customer search and selected-customer relation loading for create-job.
// Boundary: option state only; form submit state remains in useCreateJobForm.
'use client';

import { useRef, useState } from 'react';
import { getJobFormCustomerRelations, searchJobFormCustomers } from './job-form-options-api';
import { INITIAL_RELATIONS, INITIAL_SEARCH } from './job-form-dependent-initial-state';
import type { CustomerRelationsState, CustomerSearchState, JobFormBootstrap, JobFormOptions } from './create-job.types';
export function useJobFormDependentOptions(bootstrap: JobFormBootstrap) {
  // A search, manual selection or prefill supersedes every earlier customer request.
  const requestSequence = useRef(0);
  const [options, setOptions] = useState<JobFormOptions>({
    customers: [],
    serviceLocations: [],
    airconUnits: [],
    technicians: bootstrap.technicians,
  });
  const [customerSearch, setCustomerSearch] = useState<CustomerSearchState>(INITIAL_SEARCH);
  const [relationsState, setRelationsState] = useState<CustomerRelationsState>(INITIAL_RELATIONS);

  async function setCustomerQuery(query: string) {
    const searchId = ++requestSequence.current;
    setRelationsState(INITIAL_RELATIONS);
    setCustomerSearch((current) => ({ ...current, query, isLoading: true, error: null }));
    try {
      const result = await searchJobFormCustomers(query);
      if (searchId !== requestSequence.current) return;
      setOptions((current) => ({ ...current, customers: result.customers }));
      setCustomerSearch({ query, isLoading: false, hasSearched: true, error: null, limit: result.limit });
    } catch (caught) {
      if (searchId !== requestSequence.current) return;
      setOptions((current) => ({ ...current, customers: [] }));
      setCustomerSearch({
        query,
        isLoading: false,
        hasSearched: true,
        error: caught instanceof Error ? caught.message : 'ค้นหาลูกค้าไม่สำเร็จ',
        limit: 20,
      });
    }
  }

  function keepOnlySelectedCustomer(customerId: string) {
    setOptions((current) => ({
      ...current,
      customers: current.customers.filter((customer) => customer.id === customerId),
    }));
    setCustomerSearch((current) => ({ ...current, isLoading: false, hasSearched: false, error: null }));
  }

  async function loadRelations(customerId: string, prefill: boolean) {
    const requestId = ++requestSequence.current;
    setOptions((current) => ({
      ...current,
      customers: prefill ? [] : current.customers,
      serviceLocations: [],
      airconUnits: [],
    }));
    setRelationsState({ isLoading: true, error: null, loadedCustomerId: null });
    try {
      const result = await getJobFormCustomerRelations(customerId);
      if (requestId !== requestSequence.current) return null;
      setOptions((current) => ({
        ...current,
        customers: prefill ? [result.customer] : current.customers,
        serviceLocations: result.serviceLocations,
        airconUnits: result.airconUnits,
      }));
      setRelationsState({ isLoading: false, error: null, loadedCustomerId: customerId });
      return result;
    } catch (caught) {
      if (requestId !== requestSequence.current) return null;
      setRelationsState(prefill ? INITIAL_RELATIONS : {
        isLoading: false,
        error: caught instanceof Error ? caught.message : 'โหลดข้อมูลลูกค้าไม่สำเร็จ',
        loadedCustomerId: null,
      });
      return null;
    }
  }

  function clearCustomerRelations() {
    ++requestSequence.current;
    setOptions((current) => ({ ...current, customers: [], serviceLocations: [], airconUnits: [] }));
    setRelationsState(INITIAL_RELATIONS);
  }

  return {
    options,
    customerSearch,
    relationsState,
    setCustomerQuery,
    keepOnlySelectedCustomer,
    loadCustomerRelations: (customerId: string) => loadRelations(customerId, false),
    loadPrefillRelations: (customerId: string) => loadRelations(customerId, true),
    clearCustomerRelations,
  };
}
