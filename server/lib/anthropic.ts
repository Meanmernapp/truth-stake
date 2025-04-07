import Anthropic from '@anthropic-ai/sdk';

// the newest Anthropic model is "claude-3-7-sonnet-20250219" which was released February 24, 2025. Do not change this unless explicitly requested by the user.

const anthropic = new Anthropic({
  apiKey: process.env.ANTHROPIC_API_KEY || "",
});

// Function to analyze argument truthfulness and clarity
export async function analyzeArgument(argumentText: string, citations: any[]): Promise<{
  status: "verified" | "disputed" | "pending";
  analysis: string;
  score: number;
}> {
  try {
    // Prepare context with citations
    const citationsContext = citations.map((citation, index) => 
      `[${index + 1}] ${citation.title}: ${citation.description}`
    ).join('\n');

    const prompt = `
      Please analyze this debate argument for truthfulness and clarity:
      
      ARGUMENT:
      ${argumentText}
      
      REFERENCED CITATIONS:
      ${citationsContext}
      
      Evaluate the argument based on:
      1. Factual accuracy (are claims supported by evidence?)
      2. Logical coherence (does the argument flow logically?)
      3. Citation quality (are citations from reliable sources?)
      4. Context completeness (is important context missing?)
      
      Respond with JSON in this format:
      {
        "status": "verified" | "disputed" | "pending",
        "analysis": "detailed explanation of your assessment",
        "score": number between 0-1 indicating overall truthfulness and clarity
      }
    `;

    const response = await anthropic.messages.create({
      model: "claude-3-7-sonnet-20250219",
      system: "You are an objective fact-checker for a debate platform that verifies claims based on evidence and logical coherence.",
      max_tokens: 1024,
      messages: [
        { role: "user", content: prompt }
      ],
    });

    // Get the text content from the response
    const contentBlock = response.content[0];
    const textContent = contentBlock.type === 'text' 
      ? contentBlock.text 
      : JSON.stringify({status: "pending", analysis: "Failed to parse AI response", score: 0});
    
    const result = JSON.parse(textContent);
    
    return {
      status: result.status,
      analysis: result.analysis,
      score: result.score
    };
  } catch (error) {
    console.error("Error analyzing argument:", error);
    return {
      status: "pending",
      analysis: "Error analyzing argument. Please try again later.",
      score: 0
    };
  }
}

// Function to verify citation
export async function verifyCitation(citation: { title: string, source: string, url: string | null, description: string }): Promise<{
  status: "verified" | "disputed" | "pending";
  reason?: string;
}> {
  try {
    const prompt = `
      Please verify this citation for accuracy and reliability:
      
      CITATION:
      Title: ${citation.title}
      Source: ${citation.source}
      URL: ${citation.url || "No URL provided"}
      Description: ${citation.description}
      
      Evaluate the citation based on:
      1. Source reliability (is the source reputable?)
      2. Information accuracy (does the description match what the source likely says?)
      3. Contextual relevance (is the citation relevant to debates?)
      
      Respond with JSON in this format:
      {
        "status": "verified" | "disputed" | "pending",
        "reason": "explanation if disputed, or null if verified"
      }
    `;

    const response = await anthropic.messages.create({
      model: "claude-3-7-sonnet-20250219",
      system: "You are an objective citation checker for a debate platform that verifies sources for reliability and accuracy.",
      max_tokens: 1024,
      messages: [
        { role: "user", content: prompt }
      ],
    });

    // Get the text content from the response
    const contentBlock = response.content[0];
    const textContent = contentBlock.type === 'text' 
      ? contentBlock.text 
      : JSON.stringify({status: "pending", reason: "Failed to parse AI response"});
    
    return JSON.parse(textContent);
  } catch (error) {
    console.error("Error verifying citation:", error);
    return {
      status: "pending",
      reason: "Error verifying citation. Please try again later."
    };
  }
}