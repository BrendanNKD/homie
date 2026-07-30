---
id: eng-ui-design
network: engineering
note_type: design
status: active
last_updated: 2026-07-30
tags:
  - network/engineering
  - ui
  - accessibility
related:
  - "[[Product Brief]]"
  - "[[Assessment API]]"
---

# UI and content design

HOMIE uses a calm evidence workspace, not a conversational chatbot. The page
order is: question, structured details, preliminary outcome, missing
information, applicable restrictions, official sources, reviewer status, and
the four-stage trace.

## Required states

- **Empty:** example questions and a four-step “How it works” explanation
- **Validating:** inline errors with focus moved to the first invalid input
- **Loading:** named progress stages in a polite live region
- **Complete:** answer first, followed by restrictions and evidence
- **Insufficient evidence:** no definitive outcome; show what is missing
- **Evidence-only:** Ollama is unavailable; show retrieval results and a retry
- **Timeout/error:** preserve inputs and completed stage information
- **Stale/conflicting policy:** force `needs_review` and identify the evidence

## Language

Use measured phrases such as “Based on the details provided”, “This rule may
apply because”, and “The retrieved sources do not fully resolve this
situation”. Never use “approved”, “guaranteed”, or a model confidence
percentage.

## Accessibility

- Semantic landmarks and visible labels
- 44px minimum interactive targets
- Visible 2px focus outline with offset
- Errors and hints connected with `aria-describedby`
- Status changes announced with `aria-live="polite"`
- Status meaning expressed with text and icon, never colour alone
- WCAG AA contrast and `prefers-reduced-motion` support
- Desktop result rail becomes a single logical column below 960px

## Visual tokens

```css
--background: #f5f7f4;
--surface: #ffffff;
--ink: #17242c;
--muted: #617078;
--line: #dbe2df;
--primary: #12675f;
--primary-strong: #0b504a;
--accent: #e9b873;
--info: #edf5f7;
--warning: #fff4d6;
--danger: #fdecec;
```

Use system fonts, an 8px spacing rhythm, 12px controls, 18px cards, borders
instead of heavy shadows, and restrained decoration.

