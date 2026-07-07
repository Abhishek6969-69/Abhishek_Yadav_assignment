/**
 * CRM type definitions for the GrowEasy CSV Importer.
 */

export enum CRMStatus {
  GOOD_LEAD_FOLLOW_UP = 'GOOD_LEAD_FOLLOW_UP',
  DID_NOT_CONNECT = 'DID_NOT_CONNECT',
  BAD_LEAD = 'BAD_LEAD',
  SALE_DONE = 'SALE_DONE',
}

export enum DataSource {
  LEADS_ON_DEMAND = 'leads_on_demand',
  MERIDIAN_TOWER = 'meridian_tower',
  EDEN_PARK = 'eden_park',
  VARAH_SWAMY = 'varah_swamy',
  SARJAPUR_PLOTS = 'sarjapur_plots',
}

export interface CRMRecord {
  first_name: string;
  last_name: string;
  email: string;
  mobile_without_country_code: string;
  country_code: string;
  crm_status: string;
  data_source: string;
  crm_note: string;
  date_created: string;
  date_modified: string;
  company_name: string;
  designation: string;
  address: string;
  city: string;
  state: string;
}

export interface SkippedRecord {
  row_number: number;
  original_data: Record<string, string>;
  reason: string;
}

export interface ImportResult {
  successful: CRMRecord[];
  skipped: SkippedRecord[];
  total_processed: number;
  total_imported: number;
  total_skipped: number;
}

export interface CSVParseResult {
  headers: string[];
  rows: Record<string, string>[];
}
