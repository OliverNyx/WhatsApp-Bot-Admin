# WhatsApp Bot Admin Dashboard

A modern admin dashboard for managing an AI-powered WhatsApp Bot service. Built with Next.js 15 and Tailwind CSS.

![WhatsApp Bot Admin Dashboard](https://example.com/screenshot.png) <!-- Replace with an actual screenshot -->

## Features

- **Dashboard Overview**: Monitor bot status, usage statistics, and key metrics
- **Chat Testing Interface**: Test your bot responses in a simulated WhatsApp environment
- **Message Management**: View and analyze conversation history
- **User Management**: Manage user access and permissions
- **Analytics**: Track engagement metrics, response times, and popular queries
- **Knowledge Base Management**: Upload and manage documents for bot training
- **Settings**: Configure AI models, response parameters, and webhook integrations
- **Branding**: Customize the interface with your company's colors and logo
- **WhatsApp Integration**: Easy connection with the WhatsApp API

## Getting Started

### Prerequisites

- Node.js 18.0 or later
- npm or yarn
- WhatsApp account for testing

### Installation

1. Clone the repository:

```bash
git clone https://github.com/OliverNyx/WhatsApp-Bot-Admin.git
cd WhatsApp-Bot-Admin
```

2. Install dependencies:

```bash
npm install
# or
yarn install
```

3. Set up environment variables:

Create a `.env.local` file in the root directory and add the following:

```
# API Endpoints
NEXT_PUBLIC_API_BASE_URL=http://localhost:3000/api

# Authentication
NEXTAUTH_SECRET=your-secret-here
NEXTAUTH_URL=http://localhost:3000

# WhatsApp API Credentials
WHATSAPP_API_KEY=your-whatsapp-api-key
```

4. Run the development server:

```bash
npm run dev
# or
yarn dev
```

Open [http://localhost:3000](http://localhost:3000) with your browser to see the result.

## Project Structure

```
frontend/
├── app/               # Next.js App Router pages and layouts
├── components/        # Reusable UI components
├── hooks/             # Custom React hooks
├── lib/               # Utility functions and configurations
└── public/            # Static assets
```

## Backend Integration

This dashboard connects to a WhatsApp Bot backend service that handles:

- WhatsApp message processing
- AI model integration (GPT-4o)
- Vector database for knowledge retrieval
- User authentication and session management

## Deployment

### Vercel (Recommended)

The easiest way to deploy the frontend is to use [Vercel](https://vercel.com):

1. Push your code to a GitHub repository
2. Import the project in Vercel
3. Configure your environment variables
4. Deploy

### Docker

A Dockerfile is provided for containerized deployment:

```bash
docker build -t whatsapp-bot-admin .
docker run -p 3000:3000 whatsapp-bot-admin
```

## License

[MIT](LICENSE)

## Support

For support, open an issue on GitHub at [`OliverNyx/WhatsApp-Bot-Admin`](https://github.com/OliverNyx/WhatsApp-Bot-Admin/issues).
