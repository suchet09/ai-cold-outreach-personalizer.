# OutreachFlow.ai - AI Cold Outreach Personalizer

A beautiful, glassmorphic web dashboard that writes deeply personalized, high-conversion cold emails for freelancers using the Gemini API.

## Features
- **Freelancer Profiles**: Save your name, role, tech stack, and portfolio.
- **Prospect Analytics**: Target specific clients, industries, and contact names.
- **Specific Observation Hooks**: Target problems like slow loading pages, broken buttons, or bad SEO to offer value-first outreach.
- **Outreach Customizer**: Customize tone (Friendly, Professional, Bold, Casual), length, and type of hook (mini-site audit, compliment, direct question).
- **Instant Actions**: One-click copying and a direct "Send from Email Client" integration.

## Getting Started

### Prerequisites
Make sure you have [Node.js](https://nodejs.org/) installed (v18 or higher recommended).

### 1. Get a Free Gemini API Key
1. Go to [Google AI Studio](https://aistudio.google.com/).
2. Click **Get API key** and create a new key.
3. Keep this key safe.

### 2. Configure Environment Variables
1. Open the `.env` file in the root folder of this project.
2. Replace `your_gemini_api_key_here` with your API key:
   ```env
   GEMINI_API_KEY=AIzaSy...
   ```

### 3. Install & Run
Run the following commands in your terminal inside the project directory:

```bash
# Install dependencies
npm install

# Start the development server (with auto-reload)
npm run dev
```

The server will start at:
👉 **[http://localhost:3000](http://localhost:3000)**

Open this URL in your web browser to start generating outreach emails!
