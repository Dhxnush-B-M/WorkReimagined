# Design Guidelines: Work Reimagined

## Design Approach

**Reference-Based Strategy**: Drawing inspiration from Linear, Notion, and Asana - modern productivity tools that prioritize speed, clarity, and minimal cognitive load.

**Core Philosophy**: A "work companion" that removes friction. Clean, fast, intelligent - not cluttered or overwhelming.

---

## Typography System

**Font Stack**:
- Primary: Inter (Google Fonts) - clean, highly legible for UI
- Monospace: JetBrains Mono - for code snippets and technical content

**Hierarchy**:
- Hero/Headlines: text-4xl to text-5xl, font-semibold
- Page Titles: text-2xl to text-3xl, font-semibold
- Section Headers: text-xl, font-semibold
- Subsections: text-lg, font-medium
- Body Text: text-base, font-normal
- UI Labels: text-sm, font-medium
- Metadata/Timestamps: text-xs, text-gray-500

---

## Layout System

**Spacing Primitives**: Use Tailwind units of **2, 3, 4, 6, 8, 12, 16**
- Micro spacing (buttons, inputs): p-2, p-3
- Component padding: p-4, p-6
- Section spacing: py-8, py-12, py-16
- Page margins: px-6, px-8

**Grid Structure**:
- Max container width: max-w-7xl
- Dashboard: Sidebar (w-64) + Main content (flex-1)
- Cards/Tasks: Grid with gap-4 or gap-6
- Responsive: Mobile-first, stack to single column on small screens

---

## Component Library

### Navigation
**Top App Bar**:
- Fixed header with workspace switcher, search, notifications, user menu
- Height: h-16
- Search bar with keyboard shortcut hint (⌘K)

**Sidebar Navigation**:
- Collapsible left sidebar (w-64)
- Sections: Dashboard, Tasks, Meetings, Docs, Team
- Active state with subtle background highlight
- Icons from Heroicons (outline for inactive, solid for active)

### AI Copilot Interface
**Chat Panel**:
- Slide-in panel from right side (w-96)
- Conversational interface with message bubbles
- AI avatar with subtle animation on thinking state
- Quick action chips below input (e.g., "Plan my day", "Summarize meeting")
- Input with shift+enter for new line

### Task Components
**Task Cards**:
- Rounded corners (rounded-lg)
- Padding: p-4
- Sections: Title, priority badge, assignee avatar, due date, AI reasoning chip
- Drag handles for reordering
- Checkbox with smooth transition on complete

**Task Board View**:
- Kanban columns with smooth drag-and-drop
- Column headers with count badges
- Empty states with friendly illustrations/messages

**Priority Badges**:
- Urgent: Small pill with exclamation icon
- High/Medium/Low: Color-coded dots or mini badges
- AI-suggested: Sparkle icon indicator

### Meeting Components
**Meeting Card**:
- Title, timestamp, attendee avatars
- "View Summary" button
- Action items count badge
- Expandable to show full summary

**Action Item List**:
- Checkbox list with assignee avatars
- Due date pills
- Link to parent meeting context

### Smart Document Editor
**Minimal Editor Interface**:
- Clean toolbar (sticky on scroll)
- AI suggestion sidebar for document improvements
- Slash commands for quick actions
- Auto-save indicator

### Team Collaboration
**Workspace Switcher**:
- Dropdown with team list
- Create/join workspace actions
- Team member count

**Activity Feed**:
- Timeline view of recent actions
- Avatar + action description + timestamp
- Filter by team member or action type

---

## Forms & Inputs

**Text Inputs**:
- Border: border, rounded-md
- Padding: px-3 py-2
- Focus state: ring-2 with primary color
- Labels: text-sm font-medium, mb-1

**Buttons**:
- Primary: px-4 py-2, rounded-md, font-medium
- Secondary: Outlined variant
- Icon buttons: Square with padding p-2
- Disabled state: opacity-50, cursor-not-allowed

**Dropdowns/Selects**:
- Consistent with text input styling
- Chevron icon indicator
- Max height for long lists with scroll

---

## Data Visualization

**Task Analytics**:
- Simple bar charts for completed vs pending
- Donut chart for time saved by AI
- Progress bars for goal tracking
- Minimal, no heavy chart libraries - use simple CSS or lightweight SVG

---

## Interactions & Animations

**Micro-interactions** (use sparingly):
- Task completion: Smooth strikethrough + fade out
- AI thinking: Subtle pulse on avatar
- Drag and drop: Shadow elevation on lift
- Notifications: Slide-in from top-right

**Transitions**:
- Standard: transition-all duration-200 ease-in-out
- Avoid heavy animations - prioritize speed

---

## Icons

**Library**: Heroicons (via CDN)
- Outline icons for default states
- Solid icons for active/selected states
- Size: w-5 h-5 for UI, w-6 h-6 for emphasis

---

## Images

**Landing Page Hero**:
- Large hero image showing a clean, modern workspace or abstract productivity visualization
- Place behind semi-transparent overlay for text readability
- Buttons on hero should have backdrop-blur background

**Dashboard**:
- Avatar images for users (rounded-full)
- Optional: Empty state illustrations (simple, friendly line art)
- AI copilot avatar: Simple, modern icon/avatar

**Location**:
- Hero section: Full-width background image with text overlay
- User profiles: Circular avatars (w-8 h-8 to w-12 h-12)
- Empty states: Centered, max-w-sm illustrations

---

## Responsive Behavior

**Breakpoints**:
- Mobile (default): Stack all columns, collapse sidebar to hamburger menu
- Tablet (md:): 2-column layouts where appropriate
- Desktop (lg:): Full sidebar + multi-column content

**Mobile Adjustments**:
- Bottom navigation for primary actions
- Swipe gestures for task actions
- Simplified AI copilot as bottom sheet

---

## Accessibility

- ARIA labels on all interactive elements
- Keyboard navigation with visible focus states (ring-2)
- Color contrast meets WCAG AA standards
- Screen reader announcements for AI actions
- Skip links for main content

---

## Key Design Principles

1. **Speed First**: Instant feedback, optimistic UI updates, no loading spinners where possible
2. **Clarity Over Cleverness**: Obvious affordances, clear labels, simple patterns
3. **Proactive AI**: AI suggestions appear contextually, not intrusively
4. **Progressive Disclosure**: Show essential info first, details on demand
5. **Consistent Patterns**: Same interaction model across all features

This platform should feel like a productivity power-user's dream - fast, intelligent, and beautifully minimal.