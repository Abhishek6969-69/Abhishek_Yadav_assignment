import { describe, it, expect } from 'vitest';
import { buildExtractionPrompt } from '../src/services/prompt-builder.service.js';

describe('Prompt Builder Service', () => {
  const sampleHeaders = ['Name', 'Email', 'Phone', 'Status'];
  const sampleRows = [
    { Name: 'John Doe', Email: 'john@test.com', Phone: '9876543210', Status: 'interested' },
    { Name: 'Jane Smith', Email: 'jane@test.com', Phone: '1234567890', Status: 'not reachable' },
  ];

  it('system prompt includes all CRM field names', () => {
    const { systemPrompt } = buildExtractionPrompt(sampleHeaders, sampleRows);

    const crmFields = [
      'first_name',
      'last_name',
      'email',
      'mobile_without_country_code',
      'country_code',
      'crm_status',
      'data_source',
      'crm_note',
      'date_created',
      'date_modified',
      'company_name',
      'designation',
      'address',
      'city',
      'state',
    ];

    for (const field of crmFields) {
      expect(systemPrompt).toContain(field);
    }
  });

  it('system prompt includes status enum values', () => {
    const { systemPrompt } = buildExtractionPrompt(sampleHeaders, sampleRows);

    expect(systemPrompt).toContain('GOOD_LEAD_FOLLOW_UP');
    expect(systemPrompt).toContain('DID_NOT_CONNECT');
    expect(systemPrompt).toContain('BAD_LEAD');
    expect(systemPrompt).toContain('SALE_DONE');
  });

  it('system prompt includes data source values', () => {
    const { systemPrompt } = buildExtractionPrompt(sampleHeaders, sampleRows);

    expect(systemPrompt).toContain('leads_on_demand');
    expect(systemPrompt).toContain('meridian_tower');
    expect(systemPrompt).toContain('eden_park');
    expect(systemPrompt).toContain('varah_swamy');
    expect(systemPrompt).toContain('sarjapur_plots');
  });

  it('user prompt includes CSV headers', () => {
    const { userPrompt } = buildExtractionPrompt(sampleHeaders, sampleRows);

    for (const header of sampleHeaders) {
      expect(userPrompt).toContain(header);
    }
  });

  it('user prompt includes row data', () => {
    const { userPrompt } = buildExtractionPrompt(sampleHeaders, sampleRows);

    expect(userPrompt).toContain('John Doe');
    expect(userPrompt).toContain('john@test.com');
    expect(userPrompt).toContain('Jane Smith');
    expect(userPrompt).toContain('jane@test.com');
  });
});
