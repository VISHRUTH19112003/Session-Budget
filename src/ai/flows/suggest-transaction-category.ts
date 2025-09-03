'use server';

/**
 * @fileOverview AI-powered transaction category suggestion agent.
 *
 * - suggestTransactionCategory - A function that suggests a spending category for a given transaction description.
 * - SuggestTransactionCategoryInput - The input type for the suggestTransactionCategory function.
 * - SuggestTransactionCategoryOutput - The return type for the suggestTransactionCategory function.
 */

import {ai} from '@/ai/genkit';
import {z} from 'genkit';

const SuggestTransactionCategoryInputSchema = z.object({
  transactionDescription: z
    .string()
    .describe('The description of the transaction to categorize.'),
  existingCategories: z
    .array(z.string())
    .describe('A list of existing spending categories.'),
});
export type SuggestTransactionCategoryInput = z.infer<
  typeof SuggestTransactionCategoryInputSchema
>;

const SuggestTransactionCategoryOutputSchema = z.object({
  suggestedCategory: z
    .string()
    .describe(
      'The AI-suggested spending category for the transaction description.'
    ),
  reasoning: z
    .string()
    .describe(
      'The AI reasoning why this category was suggested for this transaction description.'
    ),
  shouldSurface: z
    .boolean()
    .describe(
      'A boolean value indicating whether the suggested category should be surfaced to the user or not. If false, it means that the AI is not confident about the suggestion, so it should not be displayed to the user.'
    ),
});
export type SuggestTransactionCategoryOutput = z.infer<
  typeof SuggestTransactionCategoryOutputSchema
>;

export async function suggestTransactionCategory(
  input: SuggestTransactionCategoryInput
): Promise<SuggestTransactionCategoryOutput> {
  return suggestTransactionCategoryFlow(input);
}

const prompt = ai.definePrompt({
  name: 'suggestTransactionCategoryPrompt',
  input: {schema: SuggestTransactionCategoryInputSchema},
  output: {schema: SuggestTransactionCategoryOutputSchema},
  prompt: `You are an AI assistant that suggests spending categories for transactions.

  Given a transaction description and a list of existing categories, you will suggest the most appropriate category for the transaction.
  If there are no suitable categories, you should pick the "Miscellaneous" category.

  Transaction Description: {{{transactionDescription}}}
  Existing Categories: {{#each existingCategories}}{{{this}}}{{#unless @last}}, {{/unless}}{{/each}}

  Reason step by step why you picked this category for the transaction description.
  After the reasoning, make a determination about the shouldSurface boolean field. If you are uncertain about the category suggestion, then shouldSurface should be set to false.
  If there are no categories at all, set shouldSurface to false.
`,
});

const suggestTransactionCategoryFlow = ai.defineFlow(
  {
    name: 'suggestTransactionCategoryFlow',
    inputSchema: SuggestTransactionCategoryInputSchema,
    outputSchema: SuggestTransactionCategoryOutputSchema,
  },
  async input => {
    const {output} = await prompt(input);
    return output!;
  }
);
