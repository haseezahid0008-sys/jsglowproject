
'use server';
/**
 * @fileOverview An AI agent for generating a salesman's "items to carry" list.
 *
 * - generateSalesPlanItems - A function that handles the item list generation.
 * - GenerateSalesPlanItemsInput - The input type for the function.
 * - GenerateSalesPlanItemsOutput - The return type for the function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateSalesPlanItemsInputSchema = z.object({
  prompt: z
    .string()
    .describe('A short prompt with keywords about the items, e.g., "extra soap, new brochures, price list".'),
});
export type GenerateSalesPlanItemsInput = z.infer<
  typeof GenerateSalesPlanItemsInputSchema
>;

const GenerateSalesPlanItemsOutputSchema = z.object({
  itemList: z
    .string()
    .describe('The fully-formed, detailed list of items for the salesman to carry.'),
});
export type GenerateSalesPlanItemsOutput = z.infer<
  typeof GenerateSalesPlanItemsOutputSchema
>;

export async function generateSalesPlanItems(
  input: GenerateSalesPlanItemsInput
): Promise<GenerateSalesPlanItemsOutput> {
  return generateSalesPlanItemsFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateSalesPlanItemsPrompt',
  input: {schema: GenerateSalesPlanItemsInputSchema},
  output: {schema: GenerateSalesPlanItemsOutputSchema},
  prompt: `You are an expert sales manager. Your task is to convert simple keywords into a clear, concise, and professional list of items for a salesman to carry for the day. Format it as a simple, readable text.

  Example User Prompt: "extra soap, new brochures, price list"
  Example AI Output: "Please make sure to carry the following today:
- Extra boxes of soap for potential high-demand areas.
- The new promotional brochures for the latest campaign.
- An updated copy of the complete price list."

  User Prompt: {{{prompt}}}

  Generate a suitable item list based on the prompt. Keep it professional and clear.
  `,
});

const generateSalesPlanItemsFlow = ai.defineFlow(
  {
    name: 'generateSalesPlanItemsFlow',
    inputSchema: GenerateSalesPlanItemsInputSchema,
    outputSchema: GenerateSalesPlanItemsOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
