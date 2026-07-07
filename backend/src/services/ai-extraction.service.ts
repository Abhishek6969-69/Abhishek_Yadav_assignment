import Groq from 'groq-sdk';
import type { CSVParseResult, CRMRecord, SkippedRecord, ImportResult } from '../types/crm.types.js';
import { buildExtractionPrompt } from './prompt-builder.service.js';

const MAX_RETRIES = 3;
const BASE_DELAY_MS = 1000;

/**
 * Extracts CRM records from parsed CSV data using Groq AI.
 * Processes rows in batches with retry logic and exponential backoff.
 */
export async function extractCRMRecords(csvResult: CSVParseResult): Promise<ImportResult> {
  const apiKey = process.env.GROQ_API_KEY;
  if (!apiKey) {
    throw new Error('GROQ_API_KEY environment variable is not set');
  }

  const groq = new Groq({ apiKey });
  const modelName = 'llama-3.3-70b-versatile';

  const batchSize = parseInt(process.env.AI_BATCH_SIZE || '20', 10);
  const allSuccessful: CRMRecord[] = [];
  const allSkipped: SkippedRecord[] = [];

  // Split rows into batches
  const batches: Record<string, string>[][] = [];
  for (let i = 0; i < csvResult.rows.length; i += batchSize) {
    batches.push(csvResult.rows.slice(i, i + batchSize));
  }

  console.log(`Processing ${csvResult.rows.length} rows in ${batches.length} batch(es) of up to ${batchSize}`);

  let globalRowOffset = 0;

  for (let batchIndex = 0; batchIndex < batches.length; batchIndex++) {
    const batch = batches[batchIndex];
    const { systemPrompt, userPrompt } = buildExtractionPrompt(csvResult.headers, batch);

    let result: { successful: CRMRecord[]; skipped: SkippedRecord[] } | null = null;

    for (let attempt = 1; attempt <= MAX_RETRIES; attempt++) {
      try {
        console.log(`Batch ${batchIndex + 1}/${batches.length} - Attempt ${attempt}/${MAX_RETRIES}`);

        const response = await groq.chat.completions.create({
          messages: [
            { role: 'system', content: systemPrompt },
            { role: 'user', content: userPrompt }
          ],
          model: modelName,
          temperature: 0.1,
          response_format: { type: 'json_object' }
        });

        const responseText = response.choices[0]?.message?.content || '{}';
        result = JSON.parse(responseText) as { successful: CRMRecord[]; skipped: SkippedRecord[] };

        // Validate the parsed result has the expected structure
        if (!result.successful || !Array.isArray(result.successful)) {
          result.successful = [];
        }
        if (!result.skipped || !Array.isArray(result.skipped)) {
          result.skipped = [];
        }

        // Adjust row numbers for skipped records to be global
        result.skipped = result.skipped.map((s) => ({
          ...s,
          row_number: (s.row_number || 0) + globalRowOffset,
        }));

        // Ensure all fields in successful records are strings
        result.successful = result.successful.map((record) => {
          const cleaned: Record<string, string> = {};
          for (const key of Object.keys(record) as (keyof CRMRecord)[]) {
            cleaned[key] = record[key] != null ? String(record[key]) : '';
          }
          return cleaned as unknown as CRMRecord;
        });

        console.log(
          `Batch ${batchIndex + 1}/${batches.length} - Success: ${result.successful.length} imported, ${result.skipped.length} skipped`
        );
        break; // Success, exit retry loop
      } catch (error) {
        const errorMessage = error instanceof Error ? error.message : String(error);
        console.error(
          `Batch ${batchIndex + 1}/${batches.length} - Attempt ${attempt} failed: ${errorMessage}`
        );

        if (attempt === MAX_RETRIES) {
          console.error(`Batch ${batchIndex + 1} failed after ${MAX_RETRIES} attempts. Skipping entire batch.`);
          // Skip all rows in this batch
          result = {
            successful: [],
            skipped: batch.map((row, idx) => ({
              row_number: globalRowOffset + idx + 1,
              original_data: row,
              reason: `AI extraction failed after ${MAX_RETRIES} retries: ${errorMessage}`,
            })),
          };
        } else {
          // Exponential backoff: 1s, 2s, 4s
          const delay = BASE_DELAY_MS * Math.pow(2, attempt - 1);
          console.log(`Retrying in ${delay}ms...`);
          await new Promise((resolve) => setTimeout(resolve, delay));
        }
      }
    }

    if (result) {
      allSuccessful.push(...result.successful);
      allSkipped.push(...result.skipped);
    }

    globalRowOffset += batch.length;
  }

  return {
    successful: allSuccessful,
    skipped: allSkipped,
    total_processed: csvResult.rows.length,
    total_imported: allSuccessful.length,
    total_skipped: allSkipped.length,
  };
}
