# White-Label WhatsApp Bot

A customizable WhatsApp bot with an admin dashboard that can be white-labeled for your business.

## Features

- **WhatsApp Integration**: Connect with customers through WhatsApp
- **AI-Powered Responses**: Utilizes GPT-4o for intelligent conversations
- **Admin Dashboard**: Manage and monitor your bot
- **White-Label Ready**: Customize branding and appearance
- **Analytics**: Track usage and performance
- **Multi-Tenant Support**: Serve multiple clients with one installation

## Getting Started

### Prerequisites

- Node.js (v16 or higher)
- npm or yarn
- OpenAI API key

### Installation

1. Clone the repository

```bash
git clone https://github.com/OliverNyx/WhatsApp-Bot-Admin.git
cd WhatsApp-Bot-Admin
```

2. Install dependencies

```bash
npm install
```

3. Create a `.env` file in the root directory with the following variables:

#JWT SECRET
JWT_SECRET_KEY=

#OPENAI API KEYs
OPENAI_API_KEY=

# SUPABASE API KEYs

SUPABASE_URL=
SUPABASE_SERVICE_KEY=
SUPABASE_ANON_KEY=
SUPABASE_PRIVATE_KEY=

# Connect to Supabase via connection pooling with Supavisor.

DATABASE_URL=

# Direct connection to the database. Used for migrations.

DIRECT_URL=

TAVILY_API_KEY=

PORT=8000

````

4. Start the server

```bash
npm start
````

5. Access the admin dashboard at `http://localhost:8000`

## Admin Dashboard

The admin dashboard allows you to:

- Start and stop the WhatsApp bot
- Test the bot's responses
- Configure bot settings
- Customize branding
- View analytics and message history

### Dashboard Pages

- **Home**: Overview of bot status and recent activity
- **Settings**: Configure bot behavior and AI settings
- **Branding**: Customize the appearance for white-labeling
- **Analytics**: View usage statistics and performance metrics

## WhatsApp Bot Usage

1. Start the bot from the admin dashboard
2. Scan the QR code with your WhatsApp mobile app
3. The bot will now respond to messages sent to your WhatsApp number

For testing, you can send messages to yourself with the prefix `!bot`, for example:

```
!bot Hello, how are you?
```

## White-Labeling

To white-label the bot for your clients:

1. Go to the Branding page in the admin dashboard
2. Update company information, logo, and colors
3. Save the changes

## API Endpoints

The following API endpoints are available:

- `GET /api/status`: Get the current status of the WhatsApp bot
- `POST /api/toggle-bot`: Start or stop the WhatsApp bot
- `POST /api/test-message`: Test the bot with a message
- `GET /api/settings`: Get the current bot settings
- `POST /api/settings/general`: Update general settings
- `POST /api/settings/ai`: Update AI model settings
- `POST /api/settings/advanced`: Update advanced settings
- `POST /api/branding/company-info`: Update company information

## License

This project is licensed under the MIT License - see the LICENSE file for details.

## Acknowledgements

- [WhatsApp Web.js](https://github.com/pedroslopez/whatsapp-web.js)
- [OpenAI](https://openai.com/)
- [Tailwind CSS](https://tailwindcss.com/)
- [Express](https://expressjs.com/)
