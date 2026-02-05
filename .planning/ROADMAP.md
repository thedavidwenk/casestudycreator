# Roadmap - Case Study Generator

## Phase Overview

```
┌─────────────────────────────────────────────────────────────────────────┐
│  Phase 1          Phase 2          Phase 3          Phase 4            │
│  Infrastructure   AI Engine        Generator        Branding           │
│  ┌─────────┐      ┌─────────┐      ┌─────────┐      ┌─────────┐        │
│  │ Auth    │      │ LLM     │      │ Template│      │ Upload  │        │
│  │ DB      │ ───► │ Research│ ───► │ Markdown│ ───► │ Extract │        │
│  │ Storage │      │ Chat    │      │ Preview │      │ Apply   │        │
│  └─────────┘      └─────────┘      └─────────┘      └─────────┘        │
│       │                                                   │            │
│       │               Phase 5          Phase 6            │            │
│       │               Sharing          Polish             │            │
│       │               ┌─────────┐      ┌─────────┐        │            │
│       └──────────────►│ URLs    │ ───► │ UI/UX   │◄───────┘            │
│                       │ Render  │      │ Perf    │                     │
│                       │ SEO     │      │ Launch  │                     │
│                       └─────────┘      └─────────┘                     │
└─────────────────────────────────────────────────────────────────────────┘
```

---

## Phase 1: Core Infrastructure
**Duration**: 2 weeks | **Sprint**: 0-1

### Goals
- Establish foundational authentication system
- Set up database schema for users and case studies
- Implement file upload infrastructure for later phases
- Create base UI components and layout

### Requirements Covered
- AUTH-01: Email/password authentication
- AUTH-02: OAuth login (Google)
- AUTH-03: User profile with basic info
- AUTH-04: Session management

### Key Deliverables
1. Working authentication flow (sign up, log in, log out)
2. Protected routes and session handling
3. Database with user and case_study tables
4. File upload to cloud storage (S3/Cloudflare R2)
5. Base layout with navigation

### Dependencies
- None (foundation phase)

### Exit Criteria
- [ ] User can create account with email/password
- [ ] User can log in with Google OAuth
- [ ] User session persists across page refreshes
- [ ] Database migrations run successfully
- [ ] File upload returns accessible URL
- [ ] Base UI layout renders correctly

---

## Phase 2: AI Research Engine
**Duration**: 2-3 weeks | **Sprint**: 2-3

### Goals
- Integrate Claude API for intelligent research
- Build guided questionnaire for project input
- Implement research agent that synthesizes information
- Create conversational interface for iteration

### Requirements Covered
- INPUT-01: Multi-step questionnaire for project details
- INPUT-02: Free-form text input for context
- INPUT-03: AI research synthesis from input
- INPUT-04: Display research findings for review
- INPUT-05: Iterative discussion interface

### Key Deliverables
1. Multi-step form wizard for project input
2. Claude API integration with streaming responses
3. Research agent with structured output
4. Chat interface for follow-up questions
5. Research summary display component

### Dependencies
- Phase 1: Authentication (user context needed)
- Phase 1: Database (storing research sessions)

### Exit Criteria
- [ ] User can complete project questionnaire
- [ ] AI generates research synthesis from input
- [ ] Research displays in readable format
- [ ] User can ask follow-up questions
- [ ] Conversation history persists
- [ ] Token usage tracked per user

---

## Phase 3: Case Study Generator
**Duration**: 2 weeks | **Sprint**: 3-4

### Goals
- Define case study structure and template
- Generate formatted case study from research
- Enable section-by-section editing and regeneration
- Implement Markdown export

### Requirements Covered
- GEN-01: Generate structured case study from research
- GEN-02: Standard case study template
- GEN-03: Real-time preview of generated content
- GEN-04: Section-by-section iteration
- GEN-05: Markdown export

### Key Deliverables
1. Case study template schema
2. Generation prompt engineering
3. Section editor with regenerate option
4. Live preview component
5. Markdown export functionality

### Dependencies
- Phase 2: Research engine (input for generation)
- Phase 1: Database (storing case studies)

### Exit Criteria
- [ ] Case study generates with all sections
- [ ] Each section can be individually edited
- [ ] Regenerate works for individual sections
- [ ] Preview matches final output
- [ ] Markdown export downloads correctly
- [ ] Generated content is high quality

---

## Phase 4: Brand Integration
**Duration**: 1-2 weeks | **Sprint**: 4-5

### Goals
- Enable logo upload and storage
- Implement color picker with palette saving
- Apply brand elements to case study output
- Create brand preview system

### Requirements Covered
- BRAND-01: Logo upload
- BRAND-02: Primary/secondary color selection
- BRAND-03: Apply brand to case study output

### Key Deliverables
1. Logo upload with image processing
2. Color picker component
3. Brand settings storage
4. Styled case study renderer
5. Brand preview thumbnail

### Dependencies
- Phase 1: File upload infrastructure
- Phase 3: Case study template (to apply branding)

### Exit Criteria
- [ ] User can upload logo (PNG, SVG, JPG)
- [ ] Color picker saves to user profile
- [ ] Case study displays with brand colors
- [ ] Logo appears in case study header
- [ ] Brand persists across sessions
- [ ] Brand applies to new case studies automatically

---

## Phase 5: URL & Sharing
**Duration**: 1-2 weeks | **Sprint**: 5-6

### Goals
- Generate unique, shareable URLs for case studies
- Render public case study pages (no auth)
- Implement basic SEO optimization
- Add copy-to-clipboard and share functionality

### Requirements Covered
- SHARE-01: Generate unique public URL
- SHARE-02: Public case study page (no auth required)
- SHARE-03: Basic SEO meta tags

### Key Deliverables
1. URL generation with slug
2. Public route without authentication
3. SEO meta tags (title, description, OG tags)
4. Share button with copy functionality
5. Published/unpublished toggle

### Dependencies
- Phase 3: Case study content (to display)
- Phase 4: Branding (to render styled page)

### Exit Criteria
- [ ] Each case study has unique URL
- [ ] Public URL accessible without login
- [ ] Meta tags render correctly
- [ ] Share button copies URL
- [ ] Page loads quickly (< 2s)
- [ ] Works on mobile devices

---

## Phase 6: Polish & Launch
**Duration**: 1 week | **Sprint**: 6-7

### Goals
- Refine UI/UX based on testing
- Optimize performance
- Add analytics and monitoring
- Prepare for launch

### Requirements Covered
- Cross-cutting quality requirements
- Performance optimization
- Launch readiness

### Key Deliverables
1. UI polish and consistency pass
2. Performance optimization
3. Error handling and edge cases
4. Analytics integration
5. Launch checklist completion

### Dependencies
- All previous phases complete

### Exit Criteria
- [ ] All UI components consistent
- [ ] Lighthouse score > 90
- [ ] Error boundaries in place
- [ ] Analytics tracking events
- [ ] No critical bugs
- [ ] Documentation complete

---

## Timeline Summary

```
Week 1-2:   Phase 1 - Infrastructure     ████████████████
Week 2-4:   Phase 2 - AI Engine          ████████████████████████
Week 4-6:   Phase 3 - Generator          ████████████████
Week 5-6:   Phase 4 - Branding           ████████
Week 6-7:   Phase 5 - Sharing            ████████
Week 7-8:   Phase 6 - Polish             ████████
            └── Launch Ready ─────────────────────────────► 🚀
```

## Milestones

### Milestone 1: Internal Alpha (End of Week 4)
- Authentication working
- AI research flow complete
- Basic case study generation
- **Deliverable**: Demo-able product internally

### Milestone 2: Feature Complete (End of Week 6)
- Branding integration complete
- Public URLs working
- All MVP features functional
- **Deliverable**: Beta testing ready

### Milestone 3: Launch Ready (End of Week 8)
- Polish complete
- Performance optimized
- Analytics in place
- **Deliverable**: Production deployment

---

## Risk Register

| Risk | Probability | Impact | Mitigation |
|------|-------------|--------|------------|
| AI response quality issues | Medium | High | Extensive prompt iteration, fallback templates |
| OAuth setup complexity | Low | Medium | Use established auth library (NextAuth) |
| File upload security | Medium | High | Validate file types, use signed URLs |
| Public URL abuse | Low | Medium | Rate limiting, report functionality |
| Token cost overruns | Medium | Medium | Implement usage limits, caching |
