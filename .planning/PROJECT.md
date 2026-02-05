# Case Study Generator - Project Vision

## Core Problem
Product Designers struggle to distill months (or years!) of complex, ongoing product work into concise portfolio case studies that effectively communicate their impact and decision-making to hiring teams.

## Target Audience
- **Primary**: Product Designers seeking new roles who need compelling portfolio pieces
- **Secondary**: UX Designers, Design Leads, and Design Managers
- **Tertiary**: Freelance designers building client-facing portfolios

## Product Vision
An AI-powered application that helps Product Designers transform complex projects into compelling, branded case studies through guided conversation and intelligent research synthesis.

## Main Use Cases

### UC1: Quick Case Study Generation
Designer provides project details → AI conducts research → Discussion & iteration → Polished case study output

### UC2: Brand-Consistent Output
Designer uploads CI assets → System extracts brand guidelines → Case studies automatically match personal branding

### UC3: Portfolio Integration
Generated case study receives unique URL → Designer embeds in portfolio → Hiring teams view polished presentation

### UC4: Export & Ownership
Designer exports as Markdown → Full ownership of content → Can host anywhere

## Success Metrics

### Lagging Indicators (Business)
- Monthly Active Users (MAU)
- Case studies generated per user
- User retention (30-day, 90-day)
- Conversion from free to paid (if applicable)

### Leading Indicators (Product)
- Time from start to finished case study < 30 minutes
- User satisfaction score > 4.2/5
- Case study completion rate > 70%
- Return usage (users generating multiple case studies)

## Tech Philosophy

### Lean
- Ship the smallest thing that works
- Validate assumptions before building features
- No premature optimization

### Scalable
- Architecture supports growth without rewrite
- Stateless services where possible
- Database design accommodates future features

### AI-First
- LLM is core to the experience, not bolted on
- Graceful degradation when AI is slow/unavailable
- Prompt engineering is a first-class concern

## Non-Goals (V1)
- Collaboration features
- Team accounts
- White-label solutions
- Mobile-native apps
- Real-time co-editing

## Constraints
- Budget: Minimize infrastructure costs for MVP
- Timeline: 7-8 weeks to launch-ready
- Team: Assume solo developer or small team
- AI Costs: Manage token usage carefully
