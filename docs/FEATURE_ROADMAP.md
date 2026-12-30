# Local Chat — Product Roadmap

This roadmap tracks 45 planned, user-facing improvements. Each numbered item is intended to become its own focused commit; commits should contain real implementation or tests, never empty history padding.

## Core chat experience
1. Extract reusable chat UI components.
2. Display message timestamps.
3. Regenerate an assistant response.
4. Stop an active generation.
5. Edit and resend a user message.
6. Retry a failed request.
7. Delete an individual message.
8. Confirm before clearing a conversation.
9. Show conversation character and message statistics.
10. Handle streaming errors and incomplete responses safely.

## Conversation management
11. Persist conversations locally.
12. Add a collapsible conversation sidebar.
13. Create and rename conversations.
14. Delete individual conversations.
15. Search conversation titles and content.
16. Generate conversation titles from the first prompt.
17. Export a conversation as Markdown.
18. Import conversations from validated JSON.
19. Pin favourite conversations.
20. Sort history and improve empty states.

## Ollama and model controls
21. Check Ollama connection status.
22. Refresh the installed model list manually.
23. Display model metadata and size where available.
24. Edit a system prompt.
25. Configure temperature.
26. Configure context-window size.
27. Select a model per conversation.
28. Guard model changes and explain model/API errors.

## Composer and productivity
29. Add reusable prompt templates.
30. Add a slash-command menu.
31. Add a keyboard-shortcuts reference.
32. Accept text-file drag and drop.
33. Preview and remove attached text files.
34. Improve code-block copy controls.
35. Improve Markdown rendering and export.

## Settings, polish and reliability
36. Add a dedicated settings panel.
37. Add theme presets.
38. Add font-size controls.
39. Add compact conversation density.
40. Improve keyboard and screen-reader accessibility.
41. Improve responsive sidebar behaviour.
42. Add local data-management controls.
43. Add first-run Ollama setup guidance.
44. Replace template documentation with project-specific setup docs.
45. Add lint/build checks and final regression fixes.

## Implementation rules
- Keep Ollama as the local inference provider; do not introduce a hosted dependency.
- Keep user conversations on the user's device by default.
- Validate imported data and handle unavailable browser APIs.
- Preserve the existing React + Vite stack unless a dependency is justified.
- Run available lint/build checks before calling the work complete.
