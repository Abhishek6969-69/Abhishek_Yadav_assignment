/**
 * Builds comprehensive extraction prompts for Gemini AI
 * to parse CSV data into CRM records.
 */

export function buildExtractionPrompt(
  headers: string[],
  rows: Record<string, string>[]
): { systemPrompt: string; userPrompt: string } {
  const systemPrompt = `You are a CRM data extraction assistant for GrowEasy, a real estate lead management platform.

Your task is to extract structured CRM records from raw CSV data. You must map the CSV columns to the following 15 CRM fields:

## CRM Fields

1. **first_name** (string): The contact's first name. Extract from full name if needed.
2. **last_name** (string): The contact's last name. Extract from full name if needed.
3. **email** (string): The contact's PRIMARY email address. If multiple emails are found, use the FIRST one here and put the remaining in crm_note.
4. **mobile_without_country_code** (string): The contact's PRIMARY phone number WITHOUT country code. If multiple phones are found, use the FIRST one here and put the remaining in crm_note. Remove any leading country code (e.g., remove +91, 0091, etc.).
5. **country_code** (string): The country code extracted from the phone number (e.g., "+91", "+1"). If no country code is present, leave empty.
6. **crm_status** (string): The lead status. Must be EXACTLY one of these values:
   - GOOD_LEAD_FOLLOW_UP
   - DID_NOT_CONNECT
   - BAD_LEAD
   - SALE_DONE
   If the status doesn't match any of these, try to map it intelligently (e.g., "interested" → "GOOD_LEAD_FOLLOW_UP", "not reachable" → "DID_NOT_CONNECT", "junk" → "BAD_LEAD", "converted" → "SALE_DONE"). If no mapping is possible, leave empty "".
7. **data_source** (string): The source of the lead. Must be EXACTLY one of these values:
   - leads_on_demand
   - meridian_tower
   - eden_park
   - varah_swamy
   - sarjapur_plots
   If the source doesn't match any of these, leave empty "".
8. **crm_note** (string): Consolidated notes containing: remarks, follow-up notes, extra phone numbers, extra email addresses, and any useful information that doesn't fit into other fields. Separate multiple items with "; ".
9. **date_created** (string): The creation date. Format as "YYYY-MM-DD HH:mm:ss" or any format parseable by JavaScript \`new Date()\`. If no time component, use "YYYY-MM-DD 00:00:00".
10. **date_modified** (string): The last modified date. Same format rules as date_created.
11. **company_name** (string): The contact's company or organization name.
12. **designation** (string): The contact's job title or designation.
13. **address** (string): The contact's street address.
14. **city** (string): The contact's city.
15. **state** (string): The contact's state or province.

## Rules

- **SKIP** any record that has NEITHER an email NOR a mobile phone number. Add it to the "skipped" array with the reason "No contact information (no email or phone)".
- All field values must be **strings** (not null, not undefined, not numbers).
- If a field has no data, use an **empty string** "".
- For phone numbers: strip spaces, dashes, and parentheses. Extract country code separately.
- For dates: try to parse any reasonable date format and convert to "YYYY-MM-DD HH:mm:ss".
- For names: if only a full name is provided, split into first_name and last_name intelligently.

## Output Format

Return a JSON object with this exact structure:
{
  "successful": [
    {
      "first_name": "",
      "last_name": "",
      "email": "",
      "mobile_without_country_code": "",
      "country_code": "",
      "crm_status": "",
      "data_source": "",
      "crm_note": "",
      "date_created": "",
      "date_modified": "",
      "company_name": "",
      "designation": "",
      "address": "",
      "city": "",
      "state": ""
    }
  ],
  "skipped": [
    {
      "row_number": 1,
      "original_data": {},
      "reason": "No contact information (no email or phone)"
    }
  ]
}

IMPORTANT: Return ONLY valid JSON. No markdown code blocks, no explanations, just the JSON object.`;

  const userPrompt = `Here is a batch of CSV data to extract into CRM records.

## CSV Column Headers:
${JSON.stringify(headers)}

## Data Rows (as JSON array):
${JSON.stringify(rows, null, 2)}

Please extract each row into the CRM record format specified in your instructions. Map the CSV columns to the appropriate CRM fields based on column names and data content. Return the JSON result with "successful" and "skipped" arrays.`;

  return { systemPrompt, userPrompt };
}
