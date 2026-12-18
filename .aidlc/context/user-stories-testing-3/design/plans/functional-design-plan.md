# Functional Design Plan — Leave Management App (single unit)

Inputs: unit-of-work.md, unit-of-work-story-map.md, app-architecture/*, stories.md (US-01 to US-07).

## Steps
- [ ] 1. Analyze unit context and story map
- [ ] 2. Collect answers to the questions below
- [ ] 3. Generate `functional-design/domain-entities.md`
- [ ] 4. Generate `functional-design/business-logic-model.md`
- [ ] 5. Generate `functional-design/business-rules.md`
- [ ] 6. Generate `functional-design/frontend-components.md` (components, forms, styling, visual identity)

## Questions

## Question 1
How should the working-day count treat a request that starts or ends on a weekend?

A) Count only Mon-Fri days inside the range; a range with zero working days is rejected (Recommended)

B) Count only Mon-Fri days; a zero-day range is allowed

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Count only Mon-Fri days inside the range; a range with zero working days is rejected (Recommended)

## Question 2
Can a request be made for dates in the past?

A) No, start date must be today or later (Recommended)

B) Yes, any dates are allowed

C) Other (please describe after [Answer]: tag below)

[Answer]: A) No, start date must be today or later (Recommended)

## Question 3
Does the leave allowance reset per calendar year, and can a request span two years?

A) Single fixed 20-day allowance, no year logic; spanning years is allowed (Recommended for Simple)

B) Calendar-year allowance; requests spanning years are rejected

C) Other (please describe after [Answer]: tag below)

[Answer]: A) Single fixed 20-day allowance, no year logic; spanning years is allowed (Recommended for Simple)

## Question 4
Is a manager's own leave requested and approved by anyone?

A) Managers apply like employees, and a seeded senior manager approves them

B) Managers' requests are auto-approved

C) Managers cannot apply for leave

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Managers apply like employees, and a seeded senior manager approves them

## Question 5
What visual personality should the UI have?

A) Calm, clear and friendly: teal primary, soft neutrals, rounded cards (Recommended)

B) Corporate and formal: deep navy and slate

C) Warm and modern: terracotta/amber accents

D) Other (please describe after [Answer]: tag below)

[Answer]: A) Managers apply like employees, and a seeded senior manager approves them
