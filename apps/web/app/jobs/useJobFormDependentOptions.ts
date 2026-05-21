// RTE: Owns bounded customer search and selected-customer relation loading for create-job.
// Boundary: option state only; form submit state remains in useCreateJobForm.
'use client';

import { useRef, useState } from 'react';
import { getJobFormCustomerRelations, searchJobFormCustomers } from './job-form-options-api';
import type { CustomerRelationsState, CustomerSearchState, JobFormBootstrap, JobFormOptions } from './create-job.types';

const INITIAL_SEARCH: CustomerSearchState = {
  query: '',
  isLoading: false,
  hasSearched: false,
  error: null,
  limit: 20,
};

const INITIAL_RELATIONS: CustomerRelationsState = {
  isLoading: false,
  error: null,
  loadedCustomerId: null,
};

export function useJobFormDependentOptions(bootstrap: JobFormBootstrap) {
  const searchSequence = useRef(0);
  const [options, setOptions] = useState<JobFormOptions>({
    customers: [],
    serviceLocations: [],
    airconUnits: [],
    technicians: bootstrap.technicians,
  });
  const [customerSearch, setCustomerSearch] = useState<CustomerSearchState>(INITIAL_SEARCH);
  const [relationsState, setRelationsState] = useState<CustomerRelationsState>(INITIAL_RELATIONS);

  async function setCustomerQuery(query: string) {
    const searchId = searchSequence.current + 1;
    searchSequence.current = searchId;
    setCustomerSearch((current) => ({ ...current, query, isLoading: true, error: null }));
    try {
      const result = await searchJobFormCustomers(query);
      if (searchId !== searchSequence.current) return;
      setOptions((current) => ({ ...current, customers: result.customers }));
      setCustomerSearch({ query, isLoading: false, hasSearched: true, error: null, limit: result.limit });
    } catch (caught) {
      if (searchId !== searchSequence.current) return;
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

  async function loadCustomerRelations(customerId: string) {
    setOptions((current) => ({ ...current, serviceLocations: [], airconUnits: [] }));
    setRelationsState({ isLoading: true, error: null, loadedCustomerId: null });
    try {
      const result = await getJobFormCustomerRelations(customerId);
      setOptions((current) => ({
        ...current,
        serviceLocations: result.serviceLocations,
        airconUnits: result.airconUnits,
      }));
      setRelationsState({ isLoading: false, error: null, loadedCustomerId: customerId });
    } catch (caught) {
      setRelationsState({
        isLoading: false,
        error: caught instanceof Error ? caught.message : 'โหลดข้อมูลลูกค้าไม่สำเร็จ',
        loadedCustomerId: null,
      });
    }
  }

  function clearCustomerRelations() {
    setOptions((current) => ({ ...current, customers: [], serviceLocations: [], airconUnits: [] }));
    setRelationsState(INITIAL_RELATIONS);
  }

  return {
    options,
    customerSearch,
    relationsState,
    setCustomerQuery,
    keepOnlySelectedCustomer,
    loadCustomerRelations,
    clearCustomerRelations,
  };
}
