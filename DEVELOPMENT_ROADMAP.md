# QueryHub.ai Development Roadmap
*Stripe AI Chat MVP - Perplexity-Style Revenue Analytics*

## Project Overview
Building a simplified SaaS platform that connects users' Stripe accounts via OAuth to provide AI-powered revenue insights through a chat interface. Inspired by Perplexity's clean, conversation-first approach to data analysis.

## Core Architecture
- **Chat-First Interface**: Perplexity-style conversational AI for business questions
- **Live Data Queries**: OAuth integration for real-time Stripe API access (no data storage)
- **Simplified MVP**: Focus on core value - asking revenue questions in plain English
- **Future Expansion**: Additional integrations (Google Analytics) in later phases

---

## ✅ Phase 1: Foundation & Chat Interface (COMPLETED)

### Authentication & Setup
- ✅ Next.js 15 + App Router with Turbopack
- ✅ Clerk authentication integration
- ✅ PostgreSQL database with Prisma ORM
- ✅ Environment configuration and security

### Chat-First UI Implementation
- ✅ Perplexity-style chat interface (`/chat`)
- ✅ Collapsible sidebar with navigation
- ✅ Welcome screen with example questions
- ✅ Message history UI (user/assistant bubbles)
- ✅ Responsive design for mobile/desktop

### Stripe OAuth Integration
- ✅ OAuth flow for Stripe account connection
- ✅ Secure token storage and management
- ✅ Connection status tracking
- ✅ Integration setup pages (`/integrations`)

### Database Schema (Simplified)
```prisma
model StripeConnection {
  id              String    @id @default(cuid())
  clerkUserId     String    @unique
  stripeAccountId String    
  accessToken     String    // Encrypted OAuth token
  refreshToken    String?   // Encrypted refresh token
  scope           String[]  // OAuth permissions
  livemode        Boolean   @default(false)
  connectedAt     DateTime  @default(now())
  lastUsedAt      DateTime  @default(now())
  isActive        Boolean   @default(true)
}

model ChatSession {
  id          String    @id @default(cuid())
  clerkUserId String
  title       String    @default("New Chat")
  preview     String?   // First user message preview
  createdAt   DateTime  @default(now())
  updatedAt   DateTime  @updatedAt
  messages    ChatMessage[]
  queries     AIQuery[] // Link to analytics
}

model ChatMessage {
  id            String      @id @default(cuid())
  chatSessionId String
  role          String      // "user" or "assistant"
  content       String
  timestamp     DateTime    @default(now())
  tokensUsed    Int?        // For assistant messages
  session       ChatSession @relation(fields: [chatSessionId], references: [id], onDelete: Cascade)
}

model AIQuery {
  id            String       @id @default(cuid())
  clerkUserId   String
  chatSessionId String?      // Link to chat session
  messageId     String?      // Link to specific message
  question      String       // User's question in plain English
  answer        String       // AI's response with data analysis
  tokensUsed    Int?         // OpenAI tokens consumed
  responseTime  Int?         // Response time in milliseconds
  success       Boolean      @default(true)
  errorMessage  String?      // If query failed
  createdAt     DateTime     @default(now())
}

model Usage {
  id           String    @id @default(cuid())
  clerkUserId  String
  queriesUsed  Int       @default(0)
  month        String    // Format: "2025-01"
  createdAt    DateTime  @default(now())
  updatedAt    DateTime  @updatedAt
}
```

---

## 🔄 Phase 2: AI Integration & Live Data (CURRENT PHASE)

### OpenAI Integration
- [ ] Set up OpenAI GPT-4 client configuration
- [ ] Create system prompts for Stripe revenue analysis
- [ ] Implement chat completion API calls
- [ ] Add conversation context management
- [ ] Handle API rate limiting and errors

### Live Stripe Data Queries
- [ ] Build Stripe API wrapper functions
- [ ] Implement revenue data fetching:
  - Monthly recurring revenue (MRR)
  - Customer lifetime value (LTV)  
  - Payment success/failure rates
  - Subscription metrics
  - Top customers by revenue
- [ ] Add real-time data processing
- [ ] Cache frequently accessed data

### Chat Message Persistence
- [ ] Replace in-memory message storage
- [ ] Implement database operations for chat sessions
- [ ] Add chat history retrieval
- [ ] Enable chat session management
- [ ] Support `/chat/{sessionId}` routing

### AI Query Processing
```typescript
interface QueryContext {
  userId: string;
  stripeConnection: StripeConnection;
  chatHistory: ChatMessage[];
  timeRange?: DateRange;
}

interface AIResponse {
  answer: string;
  confidence: number;
  dataSource: 'stripe' | 'cached' | 'calculated';
  tokensUsed: number;
  responseTime: number;
}
```

### Business Question Examples
- [ ] "What's my MRR for the last 6 months?"
- [ ] "Who are my top 10 customers by revenue?"
- [ ] "How many payments failed this week?"
- [ ] "What's my customer churn rate?"
- [ ] "Show me subscription cancellations this month"
- [ ] "Which payment method has the best success rate?"

---

## 🔜 Phase 3: Enhanced Features & Polish (NEXT)

### Chat Experience Improvements
- [ ] Real-time typing indicators
- [ ] Message retry functionality
- [ ] Export chat conversations
- [ ] Chat session search and filtering
- [ ] Favorite/bookmark important insights

### Error Handling & Reliability
- [ ] Graceful API failure handling
- [ ] Retry logic for failed requests
- [ ] User-friendly error messages
- [ ] Connection status monitoring
- [ ] Health checks and diagnostics

### Usage Tracking & Billing
- [ ] Token usage monitoring per user
- [ ] Monthly query limits
- [ ] Usage analytics dashboard
- [ ] Billing integration preparation
- [ ] Rate limiting implementation

### Performance Optimization
- [ ] Response caching layer
- [ ] Database query optimization
- [ ] Lazy loading for chat history
- [ ] Image/asset optimization
- [ ] SEO improvements

---

## 🔜 Phase 4: Future Expansions & Scale

### Additional Integrations
- [ ] Google Analytics 4 integration
- [ ] PayPal/other payment processors
- [ ] Shopify/e-commerce platforms
- [ ] Facebook/Google Ads attribution
- [ ] Custom webhook support

### Advanced AI Features
- [ ] Predictive analytics and trends
- [ ] Automated insights and alerts
- [ ] Custom report generation
- [ ] Data visualization in chat
- [ ] Multi-language support

### Enterprise Features
- [ ] Team collaboration
- [ ] Role-based permissions
- [ ] Custom branding
- [ ] API access for third parties
- [ ] Advanced security features

---

## API Endpoints Structure

```
# Authentication & Setup
GET  /api/auth/stripe/connect     # Initiate Stripe OAuth
POST /api/auth/stripe/callback    # Handle OAuth callback
GET  /api/connections/stripe      # Get connection status

# Chat & AI
POST /api/chat/sessions           # Create new chat session
GET  /api/chat/sessions           # Get user's chat sessions  
GET  /api/chat/sessions/[id]      # Get specific chat session
POST /api/chat/messages           # Send message and get AI response
GET  /api/chat/messages/[id]      # Get messages for session

# Data & Analytics
GET  /api/stripe/revenue          # Get revenue data
GET  /api/stripe/customers        # Get customer data
GET  /api/stripe/subscriptions    # Get subscription metrics
POST /api/ai/query               # Process natural language query

# Usage & Billing
GET  /api/usage/current          # Get current month usage
GET  /api/usage/history          # Get usage history
```

---

## Current Tech Stack

### Core Dependencies
```json
{
  "dependencies": {
    "next": "15.5.2",
    "@clerk/nextjs": "^6.7.0",
    "@prisma/client": "^6.15.0",
    "stripe": "^17.3.1",
    "openai": "^4.71.0",
    "@radix-ui/react-*": "latest",
    "tailwindcss": "^3.4.1",
    "typescript": "^5.0.0",
    "zod": "^3.22.0",
    "lucide-react": "latest"
  },
  "devDependencies": {
    "prisma": "^6.15.0",
    "@types/node": "^22.0.0",
    "turbopack": "latest"
  }
}
```

### Infrastructure
- **Frontend**: Next.js 15 with App Router + Turbopack
- **Authentication**: Clerk (handles user management)
- **Database**: PostgreSQL with Prisma ORM
- **Styling**: Tailwind CSS + shadcn/ui components
- **AI**: OpenAI GPT-4 API
- **Payments**: Stripe OAuth integration
- **Deployment**: Vercel (recommended) or similar

---

## Security & Performance Considerations

### Security
- [ ] OAuth token encryption in database
- [ ] Input sanitization for AI queries
- [ ] Rate limiting on API endpoints
- [ ] CSRF protection for sensitive operations
- [ ] Secure environment variable management

### Performance
- [ ] Database indexing for chat queries
- [ ] Redis caching for Stripe API responses
- [ ] Connection pooling for database
- [ ] CDN for static assets
- [ ] Monitoring and error tracking (Sentry)

---

## Success Metrics & KPIs

### Technical Metrics
- [ ] Chat response time: <3 seconds average
- [ ] AI query accuracy: >90% user satisfaction
- [ ] System uptime: >99.5%
- [ ] Stripe API success rate: >95%

### Business Metrics
- [ ] User engagement: messages per session
- [ ] Feature adoption: chat vs integrations usage
- [ ] User retention: monthly active users
- [ ] Query types: most common business questions
- [ ] Conversion: free to paid user rate

### User Experience Metrics
- [ ] Chat completion rate
- [ ] Error recovery success
- [ ] Time to first insight
- [ ] Feature discoverability
- [ ] Mobile vs desktop usage

---

## Deployment & Operations

### Development Workflow
- [ ] Local development with Docker PostgreSQL
- [ ] Feature branches with PR reviews
- [ ] Automated testing (unit + integration)
- [ ] Staging environment for testing
- [ ] Production deployment via CI/CD

### Monitoring & Maintenance
- [ ] Application performance monitoring
- [ ] Database performance tracking
- [ ] API usage and error logging
- [ ] User feedback collection
- [ ] Regular dependency updates

---

## Getting Started Checklist

### Prerequisites
- [ ] Node.js 18+ installed
- [ ] PostgreSQL running locally or Docker
- [ ] Stripe account with OAuth app configured
- [ ] OpenAI API key
- [ ] Clerk account and application setup

### Setup Steps
1. [ ] Clone repository and install dependencies
2. [ ] Configure environment variables (.env.local)
3. [ ] Run database migrations: `npx prisma migrate dev`
4. [ ] Start development server: `npm run dev`
5. [ ] Test Stripe OAuth connection flow
6. [ ] Verify chat interface and AI responses

This roadmap now accurately reflects our simplified, chat-first MVP approach and provides a clear path forward for building QueryHub.ai as a Perplexity-style revenue analytics tool.