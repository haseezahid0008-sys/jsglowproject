'use server';
/**
 * @fileOverview An AI agent for generating worker task descriptions.
 *
 * - generateTaskDescription - A function that handles the task generation process.
 * - GenerateTaskDescriptionInput - The input type for the generateTaskDescription function.
 * - GenerateTaskDescriptionOutput - The return type for the generateTaskDescription function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const GenerateTaskDescriptionInputSchema = z.object({
  prompt: z
    .string()
    .describe('A short prompt with keywords about the task, e.g., "50 soap, 20 bleach".'),
});
export type GenerateTaskDescriptionInput = z.infer<
  typeof GenerateTaskDescriptionInputSchema
>;

const GenerateTaskDescriptionOutputSchema = z.object({
  taskDescription: z
    .string()
    .describe('The fully-formed, detailed task description for the worker.'),
});
export type GenerateTaskDescriptionOutput = z.infer<
  typeof GenerateTaskDescriptionOutputSchema
>;

export async function generateTaskDescription(
  input: GenerateTaskDescriptionInput
): Promise<GenerateTaskDescriptionOutput> {
  return generateTaskDescriptionFlow(input);
}

const prompt = ai.definePrompt({
  name: 'generateTaskDescriptionPrompt',
  input: {schema: GenerateTaskDescriptionInputSchema},
  output: {schema: GenerateTaskDescriptionOutputSchema},
  prompt: `You are an expert logistics and warehouse manager. Your task is to convert simple keywords into a clear, concise, and professional task description for a warehouse worker.

  The user will provide a prompt with item names and quantities. You need to expand it into a formal task.

  Example User Prompt: "50 boxes soap, 20 boxes bleach"
  Example AI Output: "You are required to pack 50 boxes of soap and 20 boxes of bleach. Please ensure the packaging is secure and ready for dispatch. Update your progress upon completion."

  User Prompt: {{{prompt}}}

  Generate a suitable task description based on the prompt. Keep it professional and direct.
  `,
});

const generateTaskDescriptionFlow = ai.defineFlow(
  {
    name: 'generateTaskDescriptionFlow',
    inputSchema: GenerateTaskDescriptionInputSchema,
    outputSchema: GenerateTaskDescriptionOutputSchema,
  },
  async (input) => {
    const {output} = await prompt(input);
    return output!;
  }
);
