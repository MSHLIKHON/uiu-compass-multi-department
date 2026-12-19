# UIU Compass design direction

Proposed for review. Implementation starts after approval.

Use warm paper, near-black ink and a restrained orange inspired by the UIU crest. Degree progress should read like an academic record with a clear next step. Design Home around the credits a student still needs, then give CGPA and the advising decision their own space. [UIU crest reference](https://icsd.uiu.ac.bd/storage/legacy/2022/08/5th-UIU-ICSD-2022-Souvenir.pdf#page=109)

## References

| Product | Trait to borrow | Application |
| --- | --- | --- |
| [Linear](https://linear.app/now/how-we-redesigned-the-linear-ui) | Aligned navigation and compact, scannable rows | A quiet sidebar, a five-item mobile tab bar and consistent course row alignment |
| [Stripe Dashboard](https://support.stripe.com/questions/dashboard-home-page-charts-for-business-insights?locale=en-GB) | Headline measures with compact trends and a deeper breakdown | One prominent CGPA figure with a small, directly labelled trimester trend and an accessible history table |
| [GOV.UK](https://www.gov.uk/service-manual/design/writing-for-user-interfaces) | Plain language and clear next steps | “You need 36 more credits” and specific recovery steps when an import fails |

## Colour

| Role | Light | Dark | Allowed use |
| --- | --- | --- | --- |
| Canvas | `#F7F5F1` | `#181614` | Page and sidebar |
| Surface | `#FFFFFF` | `#211E1B` | Degree panel, menus and dialogs |
| Ink | `#231F1C` | `#F3EFEB` | Body copy, headings and figures |
| Muted ink | `#625A53` | `#BAB0A7` | Secondary labels, chart labels and metadata |
| Divider | `#E4DED7` | `#403932` | Decorative separation between rows and regions |
| Control outline | `#8C8076` | `#8C8076` | Input boundaries where needed for recognition |
| UIU orange | `#A83C06` | `#FFAC78` | Primary action, active navigation, focus and data series. Use white text on light-mode orange fills and dark canvas ink on dark-mode orange fills. |
| Success | `#27624A` | `#9BD6B8` | Completed and confirmed states |
| Warning | `#775010` | `#F4CC83` | Retake, credit load or missing prerequisite warnings |
| Error | `#A12A2A` | `#FFABA6` | Import errors and confirmed exam clashes |

Use text alongside status colours. Verify actual text, focus and control contrast against WCAG AA in both themes when implementing.

## Type, spacing and interaction

- Use Inter for English, Latin course codes and tabular figures. Use Hind Siliguri for বাংলা, starting at 16px with 1.6 line-height and normal letter spacing. Test mixed-script labels, long titles and 200% zoom.
- Use 40–48px desktop and 32–40px mobile headline figures, 24–28px page headings, 15–16px body text and 13–14px secondary labels. Give English headings slightly tighter tracking.
- Align content to an 8px grid with 4px offsets for compact controls. Give the degree panel room to breathe. Use flat rows and dividers for next actions and course lists, subtle grouping for forms, and elevation for overlays.
- Use Lucide line icons at 1.5px for navigation and controls that benefit from a symbol. Use a single-hue chart with term and endpoint labels and a text alternative. Expose calculation help through a visible, keyboard-accessible control.
- Use 150–250ms ease-out transitions for feedback and panel changes. Respect reduced motion. Keep the loading state as static placeholders shaped like the content, with a readable loading label.
- Avoid gradients, glows, glass, neon, emoji, decorative hero imagery, feature-icon grids and repetitive cards. Keep titles left-aligned and write copy around the student's decision.

## Screen priorities

| Screen | First read | Primary action |
| --- | --- | --- |
| Home | Completed and required credits, remaining credits, CGPA trend and graduation status | Plan next term. When the record is empty, add or import results first. Show up to three actions and keep secondary links quiet. |
| Courses | Trimester, course code, credits and status in record order | Add or import results. Keep curriculum and filters close to the record. |
| Plan | Selected credits, unmet prerequisites and published exam Day/T-slot conflicts | Add a course by code. Show an explicit unknown schedule when source data is missing. |
| CGPA | Current CGPA and the effect of this term's grades | Enter expected grades. |
| Tools | Fees, exam routine, cover page and backup grouped by task | Open the relevant tool directly. |

UIU identity comes from the student's program and admission trimester, the corresponding curriculum credit total, UCAM result import and UIU's Day 1–7 / T1–T4 exam conventions. Use clearly marked sample records with real catalog entries such as CSE 2215, Data Structure and Algorithms I. Use source and term labels for schedule and curriculum information.

## Findings from the existing Phase 2 work

1. Degree progress and the desktop sidebar use gradients. Use flat warm surfaces to establish the new identity.
2. Home reuses an 18px rounded, shadowed card across several sections. Give degree progress one substantial panel and make supporting actions readable as rows.
3. Font Awesome solid glyphs and boxed action icons compete with labels. Standardize on line icons in the new shell and the views being redesigned.
4. A 500ms progress animation and looping shimmer exceed the proposed motion budget. Use a brief transition and static loading placeholders.
5. The stylesheet names four font families and mixes display styles. Consolidate the new shell around Inter and Hind Siliguri, with explicit Bengali text settings.
6. Keep credit, CGPA and graduation help next to the number. Verify empty, partial and failed-import states on mobile before rollout.

Existing grading, retake, scholarship, fee, eligibility, prerequisite, curriculum and exam conflict logic remains the source for all values. Design review approves visual direction and interaction hierarchy separately from those academic rules.
