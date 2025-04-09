import Anthropic from '@anthropic-ai/sdk';

// Create Anthropic client
const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY,
});

// the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025. 

/**
 * Analyzes an argument for truthfulness and clarity
 * @param argumentText The content of the argument to analyze
 * @param citations Array of citations referenced in the argument
 * @returns Analysis results including verification status and detailed explanation
 */
export async function analyzeArgument(argumentText: string, citations: any[]): Promise<{
  status: string;
  analysis: string;
  score: number;
}> {
  try {
    const citationsText = citations.map((citation, index) => 
      `Citation ${index + 1}: "${citation.title}" from ${citation.source}${citation.url ? ` (${citation.url})` : ''} - ${citation.description}`
    ).join('\n\n');

    const systemPrompt = `You are a debate fact-checker and argument analyst. 
Your job is to assess arguments for truthfulness, logical consistency, and clarity.

Review the given argument and its citations carefully, then provide:
1. An overall verification status: "verified" (argument is largely accurate and well-supported), "disputed" (contains significant errors or unsupported claims), or "unverifiable" (insufficient evidence).
2. A detailed analysis explaining your reasoning (2-3 paragraphs).
3. A numerical score from 0-10 representing the overall quality, factual accuracy, and persuasiveness of the argument.

Focus on factual accuracy, logical consistency, use of evidence, and clarity of expression.`;

    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 1024,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Please analyze this argument and its citations:

ARGUMENT:
${argumentText}

CITATIONS:
${citationsText}

Provide your analysis in JSON format with the following structure:
{
  "status": "verified|disputed|unverifiable",
  "analysis": "Your detailed analysis here...",
  "score": score from 0-10
}`
        }
      ],
    });

    // Parse the response to extract structured data
    const content = response.content[0].text;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error("Could not extract JSON from Anthropic response");
    }
    
    const result = JSON.parse(jsonMatch[0]);
    
    return {
      status: result.status,
      analysis: result.analysis,
      score: result.score
    };
  } catch (error) {
    console.error("Error analyzing argument with Anthropic:", error);
    
    // Return a fallback response
    return {
      status: "unverifiable",
      analysis: "We encountered an issue verifying this argument. Please try again later.",
      score: 0
    };
  }
}

/**
 * Verifies the credibility and accuracy of a citation
 * @param citation The citation object to verify
 * @returns Verification results including status and reason for dispute if applicable
 */
export async function verifyCitation(citation: { title: string, source: string, url: string | null, description: string }): Promise<{
  status: string;
  reason: string;
}> {
  try {
    const systemPrompt = `You are a citation verification assistant for a debate platform.
Your job is to assess the credibility and accuracy of citations provided in arguments.

For each citation, determine:
1. Credibility: Is the source reputable and appropriate for academic or serious debate?
2. Completeness: Does the citation contain all necessary information?
3. Accuracy: Does the citation description accurately represent the source?
4. Relevance: Is the citation relevant to the argument it supports?

Provide a verification status:
- "verified": Citation is from a credible source and appears accurate and relevant
- "disputed": Citation has problems with credibility, accuracy, or relevance
- "unverifiable": Cannot determine the citation's validity due to insufficient information

If disputed, provide a clear explanation of the issues.`;

    const response = await anthropic.messages.create({
      model: 'claude-3-7-sonnet-20250219',
      max_tokens: 800,
      system: systemPrompt,
      messages: [
        {
          role: 'user',
          content: `Please verify this citation:

Title: ${citation.title}
Source: ${citation.source}
URL: ${citation.url || 'Not provided'}
Description: ${citation.description}

Provide your verification in JSON format with the following structure:
{
  "status": "verified|disputed|unverifiable",
  "reason": "Your explanation here, especially if disputed..."
}`
        }
      ],
    });

    // Parse the response to extract structured data
    const content = response.content[0].text;
    const jsonMatch = content.match(/\{[\s\S]*\}/);
    
    if (!jsonMatch) {
      throw new Error("Could not extract JSON from Anthropic response");
    }
    
    const result = JSON.parse(jsonMatch[0]);
    
    return {
      status: result.status,
      reason: result.reason
    };
  } catch (error) {
    console.error("Error verifying citation with Anthropic:", error);
    
    // Return a fallback response
    return {
      status: "unverifiable",
      reason: "We encountered an issue verifying this citation. Please try again later."
    };
  }
}