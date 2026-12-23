# Third-Party Notices

IAM Atlas is licensed under the [Apache License 2.0](LICENSE), with the credit in [NOTICE](NOTICE).
This repository also contains files from other projects, which stay under their own licenses.
This file lists them with their sources, copyright notices, and license texts.

## Files From Other Projects

| Files | Source | License |
|---|---|---|
| [`documentation-writer`](.agents/skills/documentation-writer/), [`git-commit`](.agents/skills/git-commit/), [`refactor`](.agents/skills/refactor/) | [github/awesome-copilot](https://github.com/github/awesome-copilot) | MIT |
| [`find-skills`](.agents/skills/find-skills/) | [vercel-labs/skills](https://github.com/vercel-labs/skills) | MIT |
| [`playwright-cli`](.agents/skills/playwright-cli/) | [microsoft/playwright-cli](https://github.com/microsoft/playwright-cli) | Apache-2.0 |
| [`shadcn`](.agents/skills/shadcn/) | [shadcn/ui](https://github.com/shadcn/ui) | MIT |
| [`tailwind-design-system`](.agents/skills/tailwind-design-system/) | [wshobson/agents](https://github.com/wshobson/agents) | MIT |
| [`vercel-react-best-practices`](.agents/skills/vercel-react-best-practices/) | [vercel-labs/agent-skills](https://github.com/vercel-labs/agent-skills) | MIT |
| [`vite`](.agents/skills/vite/), [`vitest`](.agents/skills/vitest/) | [antfu/skills](https://github.com/antfu/skills) | MIT |
| [UI components](frontend/src/components/ui/), [`utils.ts`](frontend/src/lib/utils.ts) | [shadcn/ui](https://github.com/shadcn/ui) | MIT |

The UI components were adapted to the design of IAM Atlas.
The skills are agent instructions in `.agents/skills/`.
The two remaining skills there, `ai-supported-ddd` and `auditor`, belong to IAM Atlas.

## MIT License

The MIT License applies to all files above except `playwright-cli`, under these copyright notices:

- `documentation-writer`, `git-commit`, and `refactor`: Copyright GitHub, Inc.
- `find-skills`: Copyright (c) 2026 Vercel, Inc.
- `shadcn`, the UI components, and `utils.ts`: Copyright (c) 2023 shadcn
- `tailwind-design-system`: Copyright (c) 2024 Seth Hobson
- `vercel-react-best-practices`: the source names Vercel as the author and MIT as the license, but contains no copyright
  notice.
- `vite` and `vitest`: Copyright (c) 2025-PRESENT Anthony Fu <https://github.com/antfu>
- The documentation that `vite` was generated from: Copyright (c) 2019-present, VoidZero Inc. and Vite contributors
- The documentation that `vitest` was generated from: Copyright (c) 2021-Present VoidZero Inc. and Vitest contributors

```text
Permission is hereby granted, free of charge, to any person obtaining a copy
of this software and associated documentation files (the "Software"), to deal
in the Software without restriction, including without limitation the rights
to use, copy, modify, merge, publish, distribute, sublicense, and/or sell
copies of the Software, and to permit persons to whom the Software is
furnished to do so, subject to the following conditions:

The above copyright notice and this permission notice shall be included in all
copies or substantial portions of the Software.

THE SOFTWARE IS PROVIDED "AS IS", WITHOUT WARRANTY OF ANY KIND, EXPRESS OR
IMPLIED, INCLUDING BUT NOT LIMITED TO THE WARRANTIES OF MERCHANTABILITY,
FITNESS FOR A PARTICULAR PURPOSE AND NONINFRINGEMENT. IN NO EVENT SHALL THE
AUTHORS OR COPYRIGHT HOLDERS BE LIABLE FOR ANY CLAIM, DAMAGES OR OTHER
LIABILITY, WHETHER IN AN ACTION OF CONTRACT, TORT OR OTHERWISE, ARISING FROM,
OUT OF OR IN CONNECTION WITH THE SOFTWARE OR THE USE OR OTHER DEALINGS IN THE
SOFTWARE.
```

## Apache License 2.0

The Apache License 2.0 applies to `playwright-cli`, Copyright (c) Microsoft Corporation.
The files are unchanged, and the source contains no `NOTICE` file.
The license text is the same as in [LICENSE](LICENSE).

## Logos

The [HAW Hamburg logo](frontend/src/assets/home/haw-hamburg-logo.png) and the
[TeSSA logo](frontend/src/assets/home/tessa-logo.png) belong to their owners.
The Apache License 2.0 does not cover them.

## Built Application

The built application and the container image also contain npm packages, such as React, React Flow, and the Inter font.
Every build collects their licenses from the installed packages in `third-party-licenses.txt`, next to the application.
The container image is based on [nginx-unprivileged](https://github.com/nginx/docker-nginx-unprivileged), whose nginx
and Alpine Linux packages also keep their own licenses.
