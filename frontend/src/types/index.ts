export interface CRMRecord {
  created_at: string;
  name: string;
  email: string;
  country_code: string;
  mobile_without_country_code: string;
  company: string;
  city: string;
  state: string;
  country: string;
  lead_owner: string;
  crm_status: string;
  crm_note: string;
  data_source: string;
  possession_time: string;
  description: string;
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

export type AppStep = 'upload' | 'preview' | 'processing' | 'results';
