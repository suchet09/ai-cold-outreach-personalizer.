const express = require('express');
const path = require('path');
const dotenv = require('dotenv');

// Load environment variables from .env file
dotenv.config();

const app = express();
const PORT = process.env.PORT || 3000;

// Middleware to parse JSON and urlencoded request bodies
app.use(express.json());
app.use(express.urlencoded({ extended: true }));

// Serve static files from the public directory
app.use(express.static(path.join(__dirname, 'public')));

// API endpoint to generate email
app.post('/api/generate-email', async (req, res) => {
  const apiKey = process.env.GEMINI_API_KEY;
  
  if (!apiKey || apiKey === 'your_gemini_api_key_here') {
    return res.status(400).json({
      error: 'Gemini API key is not configured. Please add your key to the .env file in the root folder.'
    });
  }

  const {
    freelancerName,
    freelancerRole,
    freelancerSkills,
    freelancerPortfolio,
    prospectName,
    prospectRole,
    prospectCompany,
    prospectNiche,
    prospectObservation,
    emailTone,
    emailLength,
    hookStyle
  } = req.body;

  // Input validation
  if (!freelancerName || !freelancerRole || !prospectCompany || !prospectObservation) {
    return res.status(400).json({
      error: 'Please fill in the required fields (Freelancer Name, Role, Prospect Company, and Specific Observation).'
    });
  }

  // Construct the prompt
  const systemPrompt = `You are an expert cold outreach strategist and copywriting master.
Your goal is to draft a highly personalized, high-conversion cold outreach email for a freelancer targeting a prospective client.

Freelancer Profile:
- Name: ${freelancerName}
- Role/Title: ${freelancerRole}
- Skills: ${freelancerSkills || 'Not specified'}
- Portfolio/Case Study: ${freelancerPortfolio || 'Not specified'}

Prospect Details:
- Contact Person: ${prospectName || 'Decision Maker'} (${prospectRole || 'Role not specified'})
- Company: ${prospectCompany}
- Niche/Industry: ${prospectNiche || 'Not specified'}
- Specific Observation/Hook (Use this to customize the opening): "${prospectObservation}"

Email Preferences:
- Tone: ${emailTone} (e.g., friendly, professional, direct, bold)
- Length: ${emailLength} (e.g., short/punchy, medium, detailed)
- Hook Style: ${hookStyle} (e.g., compliment, site audit, direct question)

Rules for a High-Conversion Cold Email:
1. Deep Personalization: Use the "Specific Observation/Hook" in the first 2 sentences. Show you actually researched their business. Never use generic statements.
2. Value-First: Focus on how you can solve their problem (e.g., increase conversion, save time, get more leads). Do not just list your skills.
3. Keep it brief: Ensure the email is concise and easily readable on a phone.
4. Low-friction Call to Action (CTA): Do not ask for a meeting or call. Ask a simple, low-friction question that requires a one-word reply (e.g., "Would you be open to a 2-minute Loom video of how I'd fix this?" or "Can I send over 2 quick ideas?").
5. Subject Line: Make it short, conversational, and personalized. Avoid marketing buzzwords or clickbait.

Format your response strictly as a JSON object:
{
  "subject": "Subject line text",
  "body": "Email body text using proper formatting and line breaks"
}
Ensure the JSON is valid. Do not wrap the JSON output in markdown blocks (like \`\`\`json ... \`\`\`). Return ONLY raw JSON.`;

  try {
    const model = 'gemini-2.5-flash';
    const apiUrl = `https://generativelanguage.googleapis.com/v1beta/models/${model}:generateContent?key=${apiKey}`;

    const response = await fetch(apiUrl, {
      method: 'POST',
      headers: {
        'Content-Type': 'application/json'
      },
      body: JSON.stringify({
        contents: [
          {
            parts: [
              {
                text: systemPrompt
              }
            ]
          }
        ],
        generationConfig: {
          responseMimeType: 'application/json'
        }
      })
    });

    if (!response.ok) {
      const errorData = await response.json();
      console.error('Gemini API Error:', errorData);
      return res.status(response.status).json({
        error: `Gemini API returned error: ${errorData.error?.message || response.statusText}`
      });
    }

    const data = await response.json();
    let textResult = data.candidates?.[0]?.content?.parts?.[0]?.text;

    if (!textResult) {
      throw new Error('No content returned from Gemini API.');
    }

    // Clean up response if it has markdown block wrapping
    textResult = textResult.trim();
    if (textResult.startsWith('```')) {
      textResult = textResult.replace(/^```json\s*/i, '').replace(/```$/, '').trim();
    }

    // Parse response
    const emailData = JSON.parse(textResult);
    
    return res.json({
      subject: emailData.subject,
      body: emailData.body
    });

  } catch (error) {
    console.error('Error generating email:', error);
    return res.status(500).json({
      error: 'Failed to generate email. Please check your API key and try again. Technical details: ' + error.message
    });
  }
});

// Start the server
app.listen(PORT, () => {
  console.log(`Server is running on http://localhost:${PORT}`);
  console.log(`Open http://localhost:${PORT} in your browser to view the application.`);
});
