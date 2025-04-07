import OpenAI from "openai";

// the newest OpenAI model is "gpt-4o" which was released May 13, 2024. do not change this unless explicitly requested by the user
const openai = new OpenAI({ apiKey: process.env.OPENAI_API_KEY || "" });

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

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are an objective fact-checker for a debate platform that verifies claims based on evidence and logical coherence." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" }
    });

    const result = JSON.parse(response.choices[0].message.content);
    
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
export async function verifyCitation(citation: { title: string, source: string, url: string, description: string }): Promise<{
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

    const response = await openai.chat.completions.create({
      model: "gpt-4o",
      messages: [
        { role: "system", content: "You are an objective citation checker for a debate platform that verifies sources for reliability and accuracy." },
        { role: "user", content: prompt }
      ],
      response_format: { type: "json_object" }
    });

    return JSON.parse(response.choices[0].message.content);
  } catch (error) {
    console.error("Error verifying citation:", error);
    return {
      status: "pending",
      reason: "Error verifying citation. Please try again later."
    };
  }
}
