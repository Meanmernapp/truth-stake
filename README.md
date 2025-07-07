# DebateStake

An advanced AI-powered debate platform that leverages machine learning to assess argument quality, credibility, and monetary stakes tied to truthfulness and clarity.

## Overview

DebateStake is a next-generation debate platform that combines structured argumentation with AI-powered fact-checking and monetary incentives. Users stake real money on their arguments, with rewards based on factual accuracy, logical coherence, and evidence quality.

## Key Features

### 🤖 AI-Powered Moderation
- Multi-AI model verification system using Anthropic Claude
- Real-time argument quality assessment
- Automated citation verification and fact-checking
- Credibility scoring for arguments and sources

### 💰 Monetary Stakes System
- Users stake money on argument quality and truthfulness
- AI verification determines reward distribution
- Stripe integration for secure payment processing
- Balance and reputation tracking

### 🎥 Live Debate Streaming
- Real-time video debates using WebRTC
- AI transcription and recording capabilities
- Live audience interaction and voting
- Automated highlight generation

### 🛡️ Comprehensive Admin Interface
- User management with role-based permissions
- Content moderation queue with AI assistance
- Platform analytics and statistics
- Debate and citation management tools

## Technology Stack

### Frontend
- **React 18** with TypeScript
- **Vite** for fast development and building
- **Tailwind CSS** with shadcn/ui components
- **TanStack Query** for state management
- **Wouter** for lightweight routing
- **Recharts** for data visualization

### Backend
- **Express.js** with TypeScript
- **In-memory storage** for rapid prototyping
- **WebSocket** support for real-time features
- **Multer** for file uploads

### AI & External Services
- **Anthropic Claude 4.0** for content analysis
- **Stripe** for payment processing
- **WebRTC** for peer-to-peer video communication

## Project Structure

```
├── client/                 # Frontend React application
│   ├── src/
│   │   ├── components/     # Reusable UI components
│   │   ├── pages/          # Route components
│   │   ├── hooks/          # Custom React hooks
│   │   └── lib/            # Utility functions
├── server/                 # Backend Express application
│   ├── lib/                # Server utilities
│   ├── routes.ts           # API route definitions
│   └── storage.ts          # Data storage interface
├── shared/                 # Shared TypeScript schemas
└── uploads/                # File upload directory
```

## Getting Started

### Prerequisites
- Node.js 18 or higher
- npm or yarn package manager

### Installation

1. Clone the repository:
```bash
git clone <repository-url>
cd debatestake
```

2. Install dependencies:
```bash
npm install
```

3. Set up environment variables:
```bash
# Create .env file with the following variables:
ANTHROPIC_API_KEY=your_anthropic_api_key
STRIPE_SECRET_KEY=your_stripe_secret_key
VITE_STRIPE_PUBLIC_KEY=your_stripe_public_key
```

4. Start the development server:
```bash
npm run dev
```

The application will be available at `http://localhost:5000`.

## Environment Variables

### Required
- `ANTHROPIC_API_KEY` - Anthropic Claude API key for AI analysis
- `STRIPE_SECRET_KEY` - Stripe secret key for payment processing
- `VITE_STRIPE_PUBLIC_KEY` - Stripe publishable key for frontend

### Optional
- `PORT` - Server port (default: 5000)
- `NODE_ENV` - Environment mode (development/production)

## API Documentation

### Core Endpoints

#### Debates
- `GET /api/debates` - List all debates
- `POST /api/debates` - Create new debate
- `GET /api/debates/:id` - Get debate details
- `PATCH /api/debates/:id/status` - Update debate status

#### Arguments
- `POST /api/arguments` - Submit new argument
- `GET /api/debates/:id/arguments` - Get arguments for debate
- `POST /api/arguments/:id/verify` - AI verification request

#### Live Debates
- `POST /api/live-debates` - Create live debate session
- `GET /api/live-debates/:id` - Get live debate details
- `PATCH /api/live-debates/:id/status` - Update session status

#### Payments
- `POST /api/payments/create-intent` - Create payment intent
- `POST /api/payments/add-funds` - Add funds to user balance

### WebSocket Events

#### Live Debates
- `join-room` - Join debate room
- `leave-room` - Leave debate room
- `offer`, `answer`, `ice-candidate` - WebRTC signaling
- `argument-submitted` - Real-time argument updates

## Features in Detail

### Debate Creation and Management
- Structured debate format with clear proposition statements
- Category-based organization (Politics, Science, Technology, etc.)
- Time-limited debates with automatic closure
- Stake requirements and reward calculations

### AI-Powered Verification
- Real-time argument analysis for logical consistency
- Citation verification against reliable sources
- Bias detection and neutrality scoring
- Automated fact-checking with source attribution

### User Roles and Permissions
- **Admin**: Full platform management access
- **Moderator**: Content moderation and user management
- **User**: Standard debate participation

### Payment and Incentive System
- Stake-based participation model
- Reputation scoring affects earning potential
- Automatic reward distribution based on AI verification
- Platform fee structure for sustainability

## Development

### Architecture Decisions
- In-memory storage for rapid prototyping and development
- Component-based architecture with clear separation of concerns
- TypeScript throughout for type safety
- Shared schema definitions between frontend and backend

### Code Style
- ESLint and Prettier for consistent formatting
- Functional components with React hooks
- Custom hooks for business logic
- Utility-first CSS with Tailwind

### Testing
```bash
# Run tests (when implemented)
npm test

# Type checking
npm run type-check

# Linting
npm run lint
```

## Deployment

### Production Build
```bash
npm run build
```

### Environment Setup
1. Set all required environment variables
2. Configure payment processing with Stripe
3. Set up AI service credentials
4. Configure domain and SSL certificates

### Scaling Considerations
- Database migration from in-memory to persistent storage
- CDN integration for static assets
- Load balancing for high traffic
- Caching strategy for API responses

## Contributing

### Development Workflow
1. Fork the repository
2. Create feature branch: `git checkout -b feature/amazing-feature`
3. Commit changes: `git commit -m 'Add amazing feature'`
4. Push to branch: `git push origin feature/amazing-feature`
5. Open a Pull Request

### Code Guidelines
- Follow existing TypeScript and React patterns
- Write comprehensive component documentation
- Include proper error handling
- Test new features thoroughly

## Security

### Data Protection
- Secure payment processing via Stripe
- API key protection and environment variable usage
- Input validation and sanitization
- Rate limiting on sensitive endpoints

### User Privacy
- Minimal data collection
- Secure session management
- GDPR compliance considerations
- Optional user data deletion

## License

This project is licensed under the MIT License. See the [LICENSE](LICENSE) file for details.

## Support

For support, please open an issue on GitHub or contact the development team.

## Roadmap

### Short Term
- [ ] Database integration (PostgreSQL/MongoDB)
- [ ] Enhanced mobile responsiveness
- [ ] Email notification system
- [ ] Advanced analytics dashboard

### Long Term
- [ ] Multi-language support
- [ ] Advanced AI argument coaching
- [ ] Integration with academic databases
- [ ] Mobile application development

---

Built with ❤️ for better discourse and evidence-based discussions.