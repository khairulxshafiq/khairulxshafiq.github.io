(function () {
  var root = document.querySelector(".collaborative-coding-root");
  if (!root) return;

  var people = [
    { id: "ks", name: "Khairul Shafiq", initials: "KS" },
    { id: "an", name: "ANA", initials: "AN" },
    { id: "kb", name: "KayShafiq Base", initials: "KB" }
  ];

  var systems = [
    {
      id: "m365",
      label: "M365 Automation",
      jump: { href: "https://github.com/khairulxshafiq", label: "View GitHub ↗", external: true },
      overview: {
        summary: "Read-only Microsoft 365 review scripts that snapshot forwarding, Conditional Access, and Intune compliance before any change.",
        stack: ["PowerShell", "Microsoft Graph", "Microsoft 365"],
        status: "Active",
        highlights: [
          "Scripts stay read-only and write a local CSV for review.",
          "Unexpected forwarding rules are flagged for a person, not disabled automatically.",
          "No tenant secrets or live credentials are stored in this demo."
        ]
      },
      asks: [
        { q: "What problem does this solve?", a: "It gives a reviewable snapshot of mailbox forwarding, Conditional Access, and Intune compliance without changing production settings." },
        { q: "Why this stack?", a: "PowerShell and Microsoft Graph already match day-to-day Microsoft 365 administration, and the output stays a local file a reviewer can check." },
        { q: "Current status?", a: "Active working scripts. This page is a demonstration of the review flow, not a hosted product." }
      ],
      threads: [
        {
          id: "forwarding",
          title: "Trace mailbox forwarding rules",
          file: "Forwarding.ps1",
          path: "scripts/",
          mini: [
            "#Requires -Modules Microsoft.Graph.Users",
            "Connect-MgGraph -Scopes \"MailboxSettings.Read\"",
            "$users = Get-MgUser -All -Property DisplayName,UPN",
            "$report = foreach ($user in $users) {",
            "    Get-ForwardingSnapshot $user",
            "}",
            "$report | Export-Csv .\\out\\forwarding.csv"
          ],
          added: [3, 4, 5],
          summary: "Pulled forwarding settings into a local report so unusual auto-forward rules can be reviewed before any change. The script stays read-only.",
          question: "How do we keep this from touching production mail flow? We only need a snapshot for the review.",
          answer: "The run uses read-only Graph scopes and writes a CSV locally. No mailbox settings are changed. If a rule looks unexpected, it is flagged for a human check rather than disabled automatically.",
          highlight: "flagged for a human check",
          comment: "Can we keep the CSV off shared drives until the review is done?",
          tabs: ["Changes", "Forwarding.ps1", "scopes.ps1"],
          files: {
            Changes: {
              head: "Since origin/main",
              plus: "+6",
              minus: "−4",
              blocks: [
                {
                  start: 12,
                  lines: [
                    "function Get-ForwardingSnapshot {",
                    "    param([Parameter(Mandatory)] $User)",
                    "    $settings = Get-MailboxForwarding $User.UPN",
                    "    [pscustomobject]@{",
                    "        User  = $User.UserPrincipalName",
                    "        Smtp  = $settings.ForwardingSmtpAddress",
                    "        Keep  = $settings.DeliverToMailbox",
                    "        Review = [bool]$settings.ForwardingSmtp",
                    "    }",
                    "}"
                  ],
                  deleted: [2],
                  inserted: [3, 7]
                },
                {
                  start: 28,
                  lines: [
                    "Connect-MgGraph -Scopes \"MailboxSettings.Read\"",
                    "$users = Get-MgUser -All -Property DisplayName,UPN",
                    "$report = foreach ($user in $users) {",
                    "    Get-ForwardingSnapshot -User $user",
                    "}",
                    "$report | Export-Csv .\\out\\forwarding.csv"
                  ],
                  deleted: [0],
                  inserted: [1]
                }
              ]
            },
            "Forwarding.ps1": {
              head: "Forwarding.ps1",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "function Get-ForwardingSnapshot {",
                    "    param([Parameter(Mandatory)] $User)",
                    "    $settings = Get-MailboxForwarding $User.UPN",
                    "    [pscustomobject]@{",
                    "        User  = $User.UserPrincipalName",
                    "        Smtp  = $settings.ForwardingSmtpAddress",
                    "        Review = [bool]$settings.ForwardingSmtp",
                    "    }",
                    "}"
                  ]
                }
              ]
            },
            "scopes.ps1": {
              head: "scopes.ps1",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "# Read-only scopes for the review snapshot.",
                    "$scopes = @(",
                    "    \"User.Read.All\",",
                    "    \"MailboxSettings.Read\"",
                    ")",
                    "Connect-MgGraph -Scopes $scopes"
                  ]
                }
              ]
            }
          }
        },
        {
          id: "ca",
          title: "Review Conditional Access gaps",
          file: "CaPolicy.ps1",
          path: "scripts/",
          mini: [
            "$policies = Get-MgIdentityConditionalAccessPolicy -All",
            "$policies | Select-Object DisplayName, State, CreatedDateTime",
            "# Flag policies that are report-only or missing MFA controls."
          ],
          added: [2],
          summary: "Listed Conditional Access policies with state and a short gap note. The output is a review list, not an enforcement change.",
          question: "Can this stay read-only while we compare policy names with the current baseline?",
          answer: "Yes. The script only reads policy metadata and writes a local summary. No policy is enabled, disabled, or edited.",
          highlight: "only reads policy metadata",
          comment: "Please keep report-only policies in the same table.",
          tabs: ["Changes", "CaPolicy.ps1", "notes.md"],
          files: {
            Changes: {
              head: "Since origin/main",
              plus: "+4",
              minus: "−1",
              blocks: [
                {
                  start: 8,
                  lines: [
                    "$policies = Get-MgIdentityConditionalAccessPolicy -All",
                    "$summary = $policies | ForEach-Object {",
                    "    [pscustomobject]@{",
                    "        Name  = $_.DisplayName",
                    "        State = $_.State",
                    "        Gap   = if ($_.State -ne \"enabled\") { \"needs review\" } else { \"ok\" }",
                    "    }",
                    "}"
                  ],
                  deleted: [1],
                  inserted: [2, 5]
                }
              ]
            },
            "CaPolicy.ps1": {
              head: "CaPolicy.ps1",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "$policies = Get-MgIdentityConditionalAccessPolicy -All",
                    "$policies | Select-Object DisplayName, State"
                  ]
                }
              ]
            },
            "notes.md": {
              head: "notes.md",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "# Conditional Access review",
                    "- Keep the export local",
                    "- Compare names with the current baseline",
                    "- Do not change policy state from this script"
                  ]
                }
              ]
            }
          }
        },
        {
          id: "intune",
          title: "Export Intune compliance snapshot",
          file: "Compliance.ps1",
          path: "scripts/",
          mini: [
            "$devices = Get-MgDeviceManagementManagedDevice -All",
            "$devices | Select-Object DeviceName, ComplianceState, OperatingSystem"
          ],
          added: [1],
          summary: "Exported a compliance snapshot for endpoint review. Device names stay in the local file until the check is finished.",
          question: "Does this include personal devices, or only managed endpoints?",
          answer: "It lists managed devices returned by the Graph endpoint. Personal, unmanaged devices are outside this snapshot.",
          highlight: "managed devices",
          comment: "Add OS version so the review can group Windows builds.",
          tabs: ["Changes", "Compliance.ps1", "schema.json"],
          files: {
            Changes: {
              head: "Since origin/main",
              plus: "+3",
              minus: "−1",
              blocks: [
                {
                  start: 4,
                  lines: [
                    "$devices = Get-MgDeviceManagementManagedDevice -All",
                    "$devices | Select-Object DeviceName, ComplianceState, OperatingSystem, OsVersion |",
                    "    Export-Csv .\\out\\intune-compliance.csv"
                  ],
                  deleted: [1],
                  inserted: [1]
                }
              ]
            },
            "Compliance.ps1": {
              head: "Compliance.ps1",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "$devices = Get-MgDeviceManagementManagedDevice -All",
                    "$devices | Select-Object DeviceName, ComplianceState, OperatingSystem"
                  ]
                }
              ]
            },
            "schema.json": {
              head: "schema.json",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "{",
                    "  \"DeviceName\": \"string\",",
                    "  \"ComplianceState\": \"string\",",
                    "  \"OperatingSystem\": \"string\"",
                    "}"
                  ]
                }
              ]
            }
          }
        }
      ]
    },
    {
      id: "tanair",
      label: "TanAir AI Agents",
      jump: { href: "https://tanair.my", label: "Explore TanAir ↗", external: true },
      overview: {
        summary: "An experimental AI and orchestration build. ANA drafts a plan, runs one step, and keeps a local trace of what happened.",
        stack: ["TypeScript", "Agent orchestration", "Local traces"],
        status: "Experimental AI build",
        highlights: [
          "A request is planned, then handed to a runner one step at a time.",
          "Failed tool calls stay retryable and keep the original task id.",
          "This is an experiment, not a commercially launched product."
        ]
      },
      asks: [
        { q: "What problem does this solve?", a: "It explores how an agent can take a request, draft a short plan, and leave a trace a person can review." },
        { q: "Why this stack?", a: "TypeScript keeps the planner, runner, and memory handoff in one readable sketch while the orchestration ideas are still being tested." },
        { q: "Current status?", a: "Experimental AI build. TanAir and ANA are orchestration experiments, not a launched commercial product." }
      ],
      threads: [
        {
          id: "route",
          title: "Route a request through ANA",
          file: "agent-router.ts",
          path: "src/agents/",
          mini: [
            "export type AgentTask = {",
            "  id: string",
            "  intent: string",
            "  context: string[]",
            "}",
            "export async function routeAgent(task: AgentTask) {",
            "  const plan = await planner.draft(task)",
            "  return orchestrator.run(plan)",
            "}"
          ],
          added: [6, 7],
          summary: "ANA is an experimental orchestration build. A request is drafted into a plan, then handed to the runner. This is a local architecture sketch, not a launched product.",
          question: "Where does a failed tool call go if the planner already returned a path?",
          answer: "The runner records the failed step, keeps the original task id, and returns a retryable trace. Nothing is marked complete until the last required step succeeds.",
          highlight: "retryable trace",
          comment: "Show the retry count in the trace pane.",
          tabs: ["Changes", "agent-router.ts", "planner.ts"],
          files: {
            Changes: {
              head: "Since origin/main",
              plus: "+5",
              minus: "−2",
              blocks: [
                {
                  start: 18,
                  lines: [
                    "export async function routeAgent(task: AgentTask) {",
                    "  const plan = await planner.draft(task)",
                    "  const result = await orchestrator.run(plan)",
                    "  if (!result.ok) {",
                    "    return trace.retry(task.id, result.error)",
                    "  }",
                    "  return result",
                    "}"
                  ],
                  deleted: [2],
                  inserted: [3, 4, 5]
                }
              ]
            },
            "agent-router.ts": {
              head: "agent-router.ts",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "export type AgentTask = {",
                    "  id: string",
                    "  intent: string",
                    "  context: string[]",
                    "}",
                    "",
                    "export async function routeAgent(task: AgentTask) {",
                    "  const plan = await planner.draft(task)",
                    "  return orchestrator.run(plan)",
                    "}"
                  ]
                }
              ]
            },
            "planner.ts": {
              head: "planner.ts",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "export async function draft(task: AgentTask) {",
                    "  return {",
                    "    taskId: task.id,",
                    "    steps: [\"read-context\", \"choose-tool\", \"write-trace\"]",
                    "  }",
                    "}"
                  ]
                }
              ]
            }
          }
        },
        {
          id: "memory",
          title: "Inspect agent memory handoff",
          file: "memory-handoff.ts",
          path: "src/agents/",
          mini: [
            "export function handoff(from: AgentState, note: string) {",
            "  return { ...from, notes: [...from.notes, note] }",
            "}"
          ],
          added: [1],
          summary: "Memory handoff keeps a short note trail between ANA steps so a later review can see why a tool was chosen.",
          question: "Do we store the full prompt, or only the decision note?",
          answer: "Only the decision note and task id are kept in this sketch. Full prompts stay out of the shared trace.",
          highlight: "decision note and task id",
          comment: "Keep secrets out of the note trail.",
          tabs: ["Changes", "memory-handoff.ts", "architecture.md"],
          files: {
            Changes: {
              head: "Since origin/main",
              plus: "+3",
              minus: "−1",
              blocks: [
                {
                  start: 6,
                  lines: [
                    "export function handoff(from: AgentState, note: string) {",
                    "  const safeNote = note.replace(/token|secret/gi, \"[redacted]\")",
                    "  return { ...from, notes: [...from.notes, safeNote] }",
                    "}"
                  ],
                  deleted: [1],
                  inserted: [1, 2]
                }
              ]
            },
            "memory-handoff.ts": {
              head: "memory-handoff.ts",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "export function handoff(from: AgentState, note: string) {",
                    "  return { ...from, notes: [...from.notes, note] }",
                    "}"
                  ]
                }
              ]
            },
            "architecture.md": {
              head: "architecture.md",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "# ANA handoff",
                    "1. Planner drafts the next step",
                    "2. Runner executes one tool",
                    "3. Memory keeps the decision note",
                    "4. Trace stays local to the experiment"
                  ]
                }
              ]
            }
          }
        }
      ]
    },
    {
      id: "naykey",
      label: "by.Naykey",
      jump: { href: "https://bynaykey.vercel.app", label: "Visit by.Naykey ↗", external: true },
      overview: {
        summary: "A storefront build with catalog tabs, booking copy, and a demo mode that works before live payment keys are configured.",
        stack: ["TypeScript", "Next.js", "Storefront UI"],
        status: "Active",
        highlights: [
          "Catalog tabs stay in one list: Beli, Servis, Deals, and Komuniti.",
          "Booking copy stays plain and keeps account numbers out of the public page.",
          "Demo mode can run with sample data while secrets stay out of git."
        ]
      },
      asks: [
        { q: "What problem does this solve?", a: "It gives by.Naykey a clear storefront for browsing, services, and booking without putting payment secrets on the public page." },
        { q: "Why this stack?", a: "TypeScript and Next.js fit a small storefront with catalog tabs, booking copy, and a demo mode for review." },
        { q: "Current status?", a: "Active storefront build. The public preview is available, and live payment keys stay outside this page." }
      ],
      threads: [
        {
          id: "catalog",
          title: "Check catalog tab layout",
          file: "catalog-tabs.ts",
          path: "app/",
          mini: [
            "const tabs = [\"Beli\", \"Servis\", \"Deals\", \"Komuniti\"] as const",
            "export function CatalogTabs({ active }: { active: typeof tabs[number] }) {",
            "  return tabs.map((tab) => ({ tab, selected: tab === active }))",
            "}"
          ],
          added: [0],
          summary: "by.Naykey is a storefront build with four catalog tabs. This sketch keeps the tab list in one place so the layout stays consistent.",
          question: "Should the active tab stay in the URL so a shared link opens the same view?",
          answer: "Yes. The selected tab can live in the query string. The page still renders if the value is missing, and falls back to Beli.",
          highlight: "falls back to Beli",
          comment: "Keep the Malay labels exactly as designed.",
          tabs: ["Changes", "catalog-tabs.ts", "copy.ts"],
          files: {
            Changes: {
              head: "Since origin/main",
              plus: "+4",
              minus: "−1",
              blocks: [
                {
                  start: 3,
                  lines: [
                    "const tabs = [\"Beli\", \"Servis\", \"Deals\", \"Komuniti\"] as const",
                    "export function readTab(value: string | null) {",
                    "  return tabs.includes(value as typeof tabs[number]) ? value : \"Beli\"",
                    "}"
                  ],
                  deleted: [],
                  inserted: [1, 2]
                }
              ]
            },
            "catalog-tabs.ts": {
              head: "catalog-tabs.ts",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "const tabs = [\"Beli\", \"Servis\", \"Deals\", \"Komuniti\"] as const",
                    "export function CatalogTabs({ active }: { active: typeof tabs[number] }) {",
                    "  return tabs.map((tab) => ({ tab, selected: tab === active }))",
                    "}"
                  ]
                }
              ]
            },
            "copy.ts": {
              head: "copy.ts",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "export const catalogCopy = {",
                    "  beli: \"Barang untuk dibeli\",",
                    "  servis: \"Tempahan servis\",",
                    "  deals: \"Tawaran semasa\",",
                    "  komuniti: \"Catatan komuniti\"",
                    "}"
                  ]
                }
              ]
            }
          }
        },
        {
          id: "booking",
          title: "Review booking deposit copy",
          file: "booking-copy.ts",
          path: "app/",
          mini: [
            "export const bookingCopy = {",
            "  deposit: \"Deposit dikunci semasa tempahan.\",",
            "  receipt: \"Muat naik resit untuk semakan admin.\"",
            "}"
          ],
          added: [2],
          summary: "Booking copy stays plain: deposit is locked at booking time, and a receipt is uploaded for review. No payment keys belong in this demo.",
          question: "Can the receipt step work while the storefront is still in demo mode?",
          answer: "Yes. Demo mode can keep the receipt step local. Live payment providers stay off until their keys are configured outside this page.",
          highlight: "receipt step local",
          comment: "Do not show account numbers in the public copy.",
          tabs: ["Changes", "booking-copy.ts", "README.md"],
          files: {
            Changes: {
              head: "Since origin/main",
              plus: "+2",
              minus: "−1",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "export const bookingCopy = {",
                    "  deposit: \"Deposit dikunci semasa tempahan.\",",
                    "  receipt: \"Muat naik resit untuk semakan admin.\"",
                    "}"
                  ],
                  deleted: [2],
                  inserted: [2]
                }
              ]
            },
            "booking-copy.ts": {
              head: "booking-copy.ts",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "export const bookingCopy = {",
                    "  deposit: \"Deposit dikunci semasa tempahan.\",",
                    "  receipt: \"Muat naik resit untuk semakan admin.\"",
                    "}"
                  ]
                }
              ]
            },
            "README.md": {
              head: "README.md",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "# by.Naykey",
                    "Storefront build with catalog, services, and booking copy.",
                    "Demo mode uses sample data. Secrets stay out of git."
                  ]
                }
              ]
            }
          }
        }
      ]
    },
    {
      id: "base",
      label: "KayShafiq Base",
      jump: { href: "/discord/", label: "Join Discord ↗", external: false },
      overview: {
        summary: "A bilingual community for practical AI and IT notes, workflows, and questions in English and Bahasa Melayu.",
        stack: ["Community", "Discord", "EN / BM"],
        status: "Community",
        highlights: [
          "The welcome note stays short enough to read on a phone.",
          "Threads show the task, the steps, and the point where a person still reviews the result.",
          "The invite lives on the existing /discord page."
        ]
      },
      asks: [
        { q: "What problem does this solve?", a: "It gives builders a practical place to share AI and IT workflows in English and Bahasa Melayu." },
        { q: "Why this stack?", a: "Discord is enough for a small bilingual community. The site only needs a clear invite path." },
        { q: "Current status?", a: "Community. KayShafiq Base is open through the Discord invite on this site." }
      ],
      threads: [
        {
          id: "welcome",
          title: "Draft bilingual welcome note",
          file: "welcome.md",
          path: "community/",
          mini: [
            "# KayShafiq Base",
            "Practical AI and IT notes, in English and Bahasa Melayu.",
            "Share a workflow, a template, or a question."
          ],
          added: [1, 2],
          summary: "The welcome note introduces KayShafiq Base as a bilingual community for practical AI and IT discussion.",
          question: "Should the first line stay short enough to read on a phone?",
          answer: "Yes. The note opens with the community name, then one line on language, then one invitation to share.",
          highlight: "one invitation to share",
          comment: "Keep the Discord invite on the existing /discord page.",
          tabs: ["Changes", "welcome.md", "channels.md"],
          files: {
            Changes: {
              head: "Since origin/main",
              plus: "+3",
              minus: "−1",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "# KayShafiq Base",
                    "Practical AI and IT notes, in English and Bahasa Melayu.",
                    "Share a workflow, a template, or a question."
                  ],
                  deleted: [1],
                  inserted: [1, 2]
                }
              ]
            },
            "welcome.md": {
              head: "welcome.md",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "# KayShafiq Base",
                    "Practical AI and IT notes, in English and Bahasa Melayu.",
                    "Share a workflow, a template, or a question."
                  ]
                }
              ]
            },
            "channels.md": {
              head: "channels.md",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "# Channels",
                    "- workflows",
                    "- templates",
                    "- questions"
                  ]
                }
              ]
            }
          }
        },
        {
          id: "thread",
          title: "Outline a practical AI thread",
          file: "thread-outline.md",
          path: "community/",
          mini: [
            "# Thread outline",
            "1. The task",
            "2. The steps that worked",
            "3. What still needs a human check"
          ],
          added: [3],
          summary: "A practical AI thread should show the task, the steps, and the point where a person still reviews the result.",
          question: "Can we keep tool names generic so the note stays reusable?",
          answer: "Yes. The outline talks about the task and the review step. Specific keys, hosts, and private logs stay out.",
          highlight: "review step",
          comment: "Add one line for the Bahasa Melayu summary.",
          tabs: ["Changes", "thread-outline.md", "review.md"],
          files: {
            Changes: {
              head: "Since origin/main",
              plus: "+2",
              minus: "−0",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "# Thread outline",
                    "1. The task",
                    "2. The steps that worked",
                    "3. What still needs a human check",
                    "4. Ringkasan dalam Bahasa Melayu"
                  ],
                  deleted: [],
                  inserted: [4]
                }
              ]
            },
            "thread-outline.md": {
              head: "thread-outline.md",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "# Thread outline",
                    "1. The task",
                    "2. The steps that worked",
                    "3. What still needs a human check"
                  ]
                }
              ]
            },
            "review.md": {
              head: "review.md",
              blocks: [
                {
                  start: 1,
                  lines: [
                    "# Human check",
                    "Confirm the result before it is shared.",
                    "Leave secrets and private logs out of the thread."
                  ]
                }
              ]
            }
          }
        }
      ]
    }
  ];

  var pinned = [
    { title: "Keep Graph scripts read-only", threadId: "forwarding" },
    { title: "Trace ANA retry path", threadId: "route" }
  ];

  var libraryJump = { href: "/discord/", label: "More on Discord ↗", external: false };

  var prompts = [
    {
      id: "phone-realism",
      label: "Raw Phone-Photo Realism Enhancer",
      file: "phone-realism.txt",
      path: "prompts/",
      usage: "Paste this after a generated image prompt, or use it to rewrite a glossy result. Fill the Subject, Setting, and Camera lines, then generate or edit.",
      why: "It names the usual AI tells first, then locks the output to candid phone-camera traits: true-to-life color, real light, and visible texture.",
      tips: [
        "Replace the bracketed lines only. Keep the Remove and Enforce lists intact.",
        "If a face still looks retouched, add one concrete flaw such as uneven skin tone or flyaway hair.",
        "Ask for a second pass that only removes remaining gloss, without changing pose or crop."
      ],
      asks: [
        { q: "When should I use this?", a: "Use it when an image looks too polished: plastic skin, HDR punch, beauty retouch, or cinematic color. It pushes the result back toward an unedited phone photo." },
        { q: "What should I customize?", a: "Fill Subject, Setting, and Camera. Leave the Remove and Enforce lists as written so the realism rules stay consistent." },
        { q: "Can I keep the original pose?", a: "Yes. Tell the model to keep identity, clothing, and composition unless you explicitly ask for a change." }
      ],
      prompt: [
        "You are a photo-realism editor. Rewrite or generate the image description so the result looks like an unedited candid phone photo, not an AI render.",
        "",
        "Remove:",
        "- AI gloss, plastic skin, beauty retouch, and poreless faces",
        "- HDR, oversharpening, bloom, and cinematic color grading",
        "- Studio lighting, teal-orange grades, and film-still composition",
        "- Perfect symmetry, airbrushed backgrounds, and stock-photo posing",
        "",
        "Enforce:",
        "- Candid unedited phone-camera feel",
        "- Neutral true-to-life color",
        "- Natural lighting from the actual environment",
        "- Real skin texture, pores, flyaway hair, and small imperfections",
        "- Real environmental texture: fabric weave, dust, fingerprints, uneven surfaces",
        "",
        "Subject: [describe the person or scene]",
        "Setting: [place, time of day, weather]",
        "Camera: [phone model optional], handheld, slight motion, natural exposure",
        "Keep identity, clothing, and composition unless a change is requested.",
        "",
        "Output only the revised prompt, then one short note on what was removed."
      ].join("\n")
    },
    {
      id: "identity-lock",
      label: "Character Consistency / Identity Lock",
      file: "identity-lock.txt",
      path: "prompts/",
      usage: "Write the Identity Lock block once, then swap only Scene, Wardrobe, and Lighting for each new image in the series.",
      why: "Separating immutable identity from swappable variables stops the model from rewriting the face, hair, or marks when the scene changes.",
      tips: [
        "Keep Identity Lock short and specific: face, hair, body, and marks that must never change.",
        "Copy the Identity Lock block verbatim into every later prompt in the series.",
        "If a wardrobe note conflicts with a locked mark such as glasses, keep the lock."
      ],
      asks: [
        { q: "What stays locked?", a: "Face, hair, body, and lasting marks stay in Identity Lock. Scene, wardrobe, and lighting can change from image to image." },
        { q: "How do I keep a series consistent?", a: "Repeat the Identity Lock block verbatim in every prompt. Change only the Scene, Wardrobe, or Lighting blocks." },
        { q: "What if two details conflict?", a: "Identity Lock wins. If a scene or outfit note would change a locked feature, keep the locked feature." }
      ],
      prompt: [
        "Build a modular image prompt with two layers.",
        "",
        "IDENTITY LOCK (do not change unless I rewrite this block):",
        "- Face: [age range, face shape, distinctive features]",
        "- Hair: [color, length, texture, hairline]",
        "- Body: [height impression, build]",
        "- Marks: [scars, moles, glasses, jewelry that always stays]",
        "- Look: [one sentence that defines this person]",
        "",
        "SCENE (swap freely):",
        "- Location: [place]",
        "- Action: [what they are doing]",
        "- Camera: [angle, distance, lens feel]",
        "",
        "WARDROBE (swap freely):",
        "- Outfit: [clothes, shoes, accessories that may change]",
        "- Keep identity-lock jewelry unless I say otherwise",
        "",
        "LIGHTING (swap freely):",
        "- Source: [window, overcast, indoor lamp, street]",
        "- Time: [morning, noon, dusk, night]",
        "- Color: true-to-life, no cinematic grade unless requested",
        "",
        "Rules:",
        "- Repeat the Identity Lock block verbatim in every image of the series.",
        "- Change only Scene, Wardrobe, or Lighting.",
        "- If a detail conflicts with Identity Lock, keep Identity Lock.",
        "",
        "Return the full prompt with the four labeled blocks."
      ].join("\n")
    },
    {
      id: "angle-rotation",
      label: "Angle & Expression Rotation Rules",
      file: "angle-rotation.txt",
      path: "prompts/",
      usage: "Add this rule set to a series prompt. Paste the previous outputs, or write \"first image\", then generate the next frame.",
      why: "It forces a new camera angle, candid moment, expression, and styling choice so consecutive outputs do not collapse into the same portrait.",
      tips: [
        "Keep a short log of the last three angle and expression pairs.",
        "Ban the default centered smile unless you explicitly want a portrait.",
        "Change styling only when the scene allows it, so continuity still holds."
      ],
      asks: [
        { q: "What repetition does this stop?", a: "It stops repeated camera angles, expressions, and centered smile portraits across consecutive outputs." },
        { q: "What must change each time?", a: "At least camera angle and expression. Candid moment and styling should also vary when the scene allows." },
        { q: "What stays the same?", a: "Identity, wardrobe constraints, and setting continuity stay unless you change them." }
      ],
      prompt: [
        "You are generating a consecutive series. Prevent repeated shots.",
        "",
        "For output N, choose a combination that has not appeared in the last 3 outputs:",
        "- Camera angle: eye-level, slight high, slight low, over-shoulder, three-quarter, profile, from behind, close crop, medium, wide",
        "- Candid moment: mid-step, looking away, mid-laugh, checking a phone, adjusting clothing, reaching, pausing, turning",
        "- Expression: neutral, focused, amused, tired, surprised, thoughtful, mid-speech",
        "- Styling: vary hair fall, sleeve position, accessory visibility, and outer layer when the scene allows",
        "",
        "Hard rules:",
        "- Do not reuse the previous camera angle.",
        "- Do not reuse the previous expression.",
        "- Do not default to a centered portrait with a camera-facing smile.",
        "- Keep identity, wardrobe constraints, and setting continuity unless I change them.",
        "- State the chosen angle, moment, expression, and styling in one line before the image prompt.",
        "",
        "Series context: [paste previous outputs or \"first image\"]",
        "Subject and setting: [describe]"
      ].join("\n")
    },
    {
      id: "local-defect",
      label: "Local Defect Fix vs Full Regen",
      file: "local-defect.txt",
      path: "prompts/",
      usage: "Use this when one isolated defect is wrong. Name the defect, its location, and the correction. Keep the rest of the frame locked.",
      why: "A local-edit brief tells the model to repair one region and preserve identity, crop, lighting, and background, instead of regenerating the whole image.",
      tips: [
        "Name one defect only. A second defect belongs in a later pass.",
        "For broken text, paste the exact replacement string.",
        "If identity is already broken or the defect covers most of the frame, choose a full regeneration."
      ],
      asks: [
        { q: "When is a local fix enough?", a: "When one isolated defect is wrong, such as hands, text, or a stray object, and the rest of the frame is already usable." },
        { q: "What must stay unchanged?", a: "Face, identity, pose, crop, lighting, color, clothing, and every region outside the defect." },
        { q: "When should I regenerate instead?", a: "Regenerate when the defect covers most of the frame or identity is already broken. The prompt asks the model to say so." }
      ],
      prompt: [
        "Edit the existing image. Do not regenerate the whole frame.",
        "",
        "Defect to fix: [hands / text / stray object / other]",
        "Location: [where it appears]",
        "Desired correction: [what it should look like]",
        "",
        "Preserve:",
        "- Face, identity, expression, and gaze",
        "- Pose, crop, camera angle, and background",
        "- Lighting, color, and grain",
        "- Clothing and all regions outside the defect",
        "",
        "Edit rules:",
        "- Change only the defective region and the smallest surrounding area needed for a natural blend",
        "- Match original lighting, perspective, and texture",
        "- If the defect is unreadable text, replace it with the exact string: [text]",
        "- If a hand is wrong, keep the same gesture and correct anatomy only",
        "- If a stray object should go, fill with matching background, not a new scene",
        "",
        "If the defect covers most of the frame or identity is already broken, say so and recommend a full regeneration instead of a local edit.",
        "",
        "Return: (1) the local-edit instruction, (2) a preserve list, (3) a go / no-go note on whether a full regen is actually required."
      ].join("\n")
    },
    {
      id: "m365-readonly",
      label: "M365 Read-Only Diagnostic Prompt",
      file: "m365-readonly.txt",
      path: "prompts/",
      usage: "Fill the Goal and Environment lines, then ask for the script. Review the scopes and CSV columns before anyone runs it.",
      why: "It forces least-privilege read scopes, a local CSV, human-review flags, and an explicit ban on automatic production changes.",
      tips: [
        "Name the audit target, not a live tenant secret or credential.",
        "Reject any draft that requests write, disable, or delete permissions.",
        "Keep the CSV local until a person finishes the review."
      ],
      asks: [
        { q: "What does this script refuse to do?", a: "It refuses to create, update, disable, delete, or send anything. Unexpected items are flagged for a person, not changed automatically." },
        { q: "Which permissions are allowed?", a: "Least-privilege read scopes only. If a needed permission is broader than read, the prompt says to stop and propose a narrower alternative." },
        { q: "Where does the output go?", a: "A local CSV plus a short human-review checklist. Tokens, passwords, secrets, and phone numbers stay out of the script and the report." }
      ],
      prompt: [
        "Write a Microsoft 365 audit script that is read-only.",
        "",
        "Goal: [forwarding rules / Conditional Access / Intune compliance / mailbox permissions / other]",
        "Environment: [tenant nickname only, never paste secrets]",
        "",
        "Requirements:",
        "- Use least-privilege read scopes only. List every scope and why it is needed.",
        "- Connect with Connect-MgGraph using those read scopes.",
        "- Do not create, update, disable, delete, or send anything.",
        "- Write results to a local CSV. Do not upload the CSV.",
        "- Flag unexpected items for human review. Do not auto-remediate.",
        "- Include a dry explanation of what a reviewer should check.",
        "- Redact or omit tokens, passwords, client secrets, and personal phone numbers.",
        "- If a required permission is broader than read, stop and propose a narrower read-only alternative.",
        "",
        "Output:",
        "1. The PowerShell script",
        "2. The exact read scopes",
        "3. The CSV columns",
        "4. A short human-review checklist",
        "5. An explicit statement that the script makes zero automatic production changes"
      ].join("\n")
    },
    {
      id: "delegate-verify",
      label: "Multi-Agent Delegate-Verify Pattern",
      file: "delegate-verify.txt",
      path: "prompts/",
      usage: "Fill the outcome, scope, and verification checks. Use this when one agent plans and another executes, and a person must approve any external action.",
      why: "It keeps the run to one scoped outcome, checks the result against explicit criteria, and stops before any external action until a person approves.",
      tips: [
        "Write one outcome sentence. Split extra goals into a later run.",
        "Make each verification check observable, not a vague quality note.",
        "If approval is missing or unclear, the correct action is to do nothing."
      ],
      asks: [
        { q: "What is the one outcome?", a: "One scoped deliverable. Extra goals stay out of this run so verification stays checkable." },
        { q: "When does a worker start the next step?", a: "Only after the previous step is verified against every listed criterion. A failed check returns the gap and a retry instruction." },
        { q: "When is human approval required?", a: "Before any external action such as email, post, deploy, purchase, permission change, or a message to another person." }
      ],
      prompt: [
        "You are the orchestrator. Complete one scoped outcome, then stop.",
        "",
        "Outcome: [one sentence, one deliverable]",
        "In scope: [what may be done]",
        "Out of scope: [what must not be done]",
        "Verification criteria:",
        "- [check 1]",
        "- [check 2]",
        "- [check 3]",
        "",
        "Delegate:",
        "- Assign one worker a single step with a clear input and expected output.",
        "- Do not start a second step until the first step is verified.",
        "",
        "Verify:",
        "- Compare the worker result against every verification criterion.",
        "- If a criterion fails, return the gap and a retry instruction. Do not mark the outcome complete.",
        "",
        "Human approval:",
        "- Before any external action (email, post, deploy, purchase, permission change, or message to another person), stop and ask for explicit approval.",
        "- Show the exact action, destination, and payload.",
        "- If approval is missing or unclear, do nothing.",
        "",
        "Return: plan, worker result, verification table, and the approval request if an external action is next."
      ].join("\n")
    }
  ];

  var state = {
    systemId: "m365",
    threadId: "forwarding",
    promptId: "",
    tab: "Overview",
    comment: true,
    expanded: false,
    sidebar: true,
    search: false,
    query: "",
    menu: "",
    following: -1,
    pane: "trace",
    draft: "",
    messages: [],
    asked: [],
    copied: false
  };

  function $(sel) { return root.querySelector(sel); }
  function $all(sel) { return Array.prototype.slice.call(root.querySelectorAll(sel)); }

  function currentSystem() {
    return systems.filter(function (s) { return s.id === state.systemId; })[0] || systems[0];
  }

  function currentThread() {
    var system = currentSystem();
    return system.threads.filter(function (t) { return t.id === state.threadId; })[0] || system.threads[0];
  }

  function inLibrary() {
    return Boolean(state.promptId);
  }

  function currentPrompt() {
    return prompts.filter(function (p) { return p.id === state.promptId; })[0] || prompts[0];
  }

  function currentAsks() {
    return inLibrary() ? currentPrompt().asks : currentSystem().asks;
  }

  function currentJump() {
    return inLibrary() ? libraryJump : currentSystem().jump;
  }

  function promptPreview(prompt) {
    return prompt.prompt.split("\n").slice(0, 6);
  }

  function findThread(id) {
    for (var i = 0; i < systems.length; i++) {
      for (var j = 0; j < systems[i].threads.length; j++) {
        if (systems[i].threads[j].id === id) {
          return { system: systems[i], thread: systems[i].threads[j] };
        }
      }
    }
    return null;
  }

  function escapeHtml(text) {
    return String(text)
      .replace(/&/g, "&amp;")
      .replace(/</g, "&lt;")
      .replace(/>/g, "&gt;");
  }

  function highlight(text) {
    var escaped = escapeHtml(text);
    return escaped.replace(
      /(\/\/.*$|#.*$|"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'|\b(?:export|async|function|const|return|type|typeof|if|param|foreach)\b|\b(?:string|boolean|number|AgentTask|AgentState)\b|\b(?:Connect-MgGraph|Get-MgUser|Get-MgIdentityConditionalAccessPolicy|Get-MgDeviceManagementManagedDevice|Export-Csv|Select-Object|ForEach-Object|Get-ForwardingSnapshot|Get-MailboxForwarding)\b|\b(?:planner|orchestrator|trace|tabs)\b)/g,
      function (token) {
        if (token.indexOf("//") === 0 || token.indexOf("#") === 0) return '<span class="comment">' + token + "</span>";
        if (token.charAt(0) === '"' || token.charAt(0) === "'") return '<span class="green">' + token + "</span>";
        if (/^(export|async|function|const|return|type|typeof|if|param|foreach)$/.test(token)) return '<span class="purple">' + token + "</span>";
        if (/^(string|boolean|number|AgentTask|AgentState)$/.test(token)) return '<span class="blue">' + token + "</span>";
        if (/^(Connect-MgGraph|Get-MgUser|Get-MgIdentityConditionalAccessPolicy|Get-MgDeviceManagementManagedDevice|Export-Csv|Select-Object|ForEach-Object|Get-ForwardingSnapshot|Get-MailboxForwarding)$/.test(token)) return '<span class="blue">' + token + "</span>";
        return '<span class="indigo">' + token + "</span>";
      }
    );
  }

  function avatar(kind) {
    var person = people.filter(function (p) { return p.id === kind; })[0] || people[0];
    return '<span class="avatar ' + person.id + '" aria-hidden="true">' + person.initials + "</span>";
  }

  function matchesQuery(text) {
    if (!state.query) return true;
    return text.toLowerCase().indexOf(state.query.toLowerCase()) !== -1;
  }

  function renderSidebar() {
    var html = "";
    html += "<label>Pinned</label>";
    pinned.forEach(function (item, i) {
      if (!matchesQuery(item.title)) return;
      html += '<button class="side-row" data-thread="' + item.threadId + '"><span>〉</span>' + escapeHtml(item.title) + (i === 1 ? "<b>●</b>" : "") + "</button>";
    });
    html += "<label>Projects</label>";
    systems.forEach(function (system) {
      var open = system.id === state.systemId;
      var selected = open && !inLibrary();
      html += '<button class="side-row' + (selected ? " active" : "") + '" data-system="' + system.id + '"><span>' + (open ? "⌄" : "♧") + "</span>" + escapeHtml(system.label) + "</button>";
      if (open) {
        system.threads.forEach(function (thread, i) {
          if (!matchesQuery(thread.title) && !matchesQuery(system.label)) return;
          html += '<button class="side-row nested' + (!inLibrary() && thread.id === state.threadId ? " active" : "") + '" data-thread="' + thread.id + '"><span>' + (i === 0 ? "♧" : "〉") + "</span>" + escapeHtml(thread.title) + (i === 0 ? "<b>◦</b>" : "") + "</button>";
        });
      }
    });
    html += "<label>Prompt Library</label>";
    prompts.forEach(function (prompt) {
      if (!matchesQuery(prompt.label) && !matchesQuery("Prompt Library")) return;
      html += '<button class="side-row' + (state.promptId === prompt.id ? " active" : "") + '" data-prompt="' + prompt.id + '"><span>〉</span>' + escapeHtml(prompt.label) + "</button>";
    });
    html += "<label>Threads</label>";
    systems.forEach(function (system) {
      system.threads.forEach(function (thread) {
        if (!matchesQuery(thread.title)) return;
        html += '<button class="side-row thread" data-thread="' + thread.id + '">' + escapeHtml(thread.title) + "</button>";
      });
    });
    $("#cc-sidebar").innerHTML = html;
  }

  function renderPromptGuide() {
    var prompt = currentPrompt();
    var html = '<div class="file-label">Guide <span>' + escapeHtml(prompt.path + prompt.file) + "</span></div>";
    html += '<div class="mini-code">';
    promptPreview(prompt).forEach(function (line) {
      html += "<div>" + escapeHtml(line) + "</div>";
    });
    html += "</div>";
    html += '<div class="prompt-guide">';
    html += "<h3>How to use</h3><p>" + escapeHtml(prompt.usage) + "</p>";
    html += "<h3>Why it works</h3><p>" + escapeHtml(prompt.why) + "</p>";
    html += "<h3>Customization tips</h3><ul>";
    prompt.tips.forEach(function (tip) {
      html += "<li>" + escapeHtml(tip) + "</li>";
    });
    html += "</ul></div>";
    state.messages.forEach(function (msg) {
      if (msg.kind === "answer") {
        html += '<div class="message answer"><span class="message-avatar ai">AⅠ</span><p>' + escapeHtml(msg.text) + "</p></div>";
      } else if (msg.kind === "ask") {
        html += '<div class="message"><div class="message-avatar">' + avatar("ks") + "</div><p>" + escapeHtml(msg.text) + "</p></div>";
      }
    });
    html += '<div class="quick-ask" aria-label="Quick questions">';
    currentAsks().forEach(function (ask, i) {
      html += '<button type="button" class="ask-chip" data-ask="' + i + '">' + escapeHtml(ask.q) + "</button>";
    });
    html += "</div>";
    $("#cc-conversation").innerHTML = html;
  }

  function renderConversation() {
    if (inLibrary()) {
      renderPromptGuide();
      return;
    }
    var thread = currentThread();
    var html = '<div class="file-label">Edit <span>' + escapeHtml(thread.path + thread.file) + "</span>⌄</div>";
    html += '<div class="mini-code">';
    thread.mini.forEach(function (line, i) {
      html += '<div class="' + (thread.added.indexOf(i) !== -1 ? "added" : "") + '">' + highlight(line) + "</div>";
    });
    html += "</div>";
    html += "<p>" + escapeHtml(thread.summary) + "</p>";
    html += '<div class="message"><div class="message-avatar">' + avatar("ks") + avatar("kb") + "</div><p>" + escapeHtml(thread.question) + "</p></div>";
    html += '<div class="message answer"><span class="message-avatar ai">AⅠ</span><p>' + escapeHtml(thread.answer).replace(escapeHtml(thread.highlight), '<button class="highlight" data-action="toggle-comment">' + escapeHtml(thread.highlight) + "</button>") + "</p></div>";
    html += '<div class="comment-block">' + avatar("an") + '<button class="comment-toggle" data-action="toggle-comment">1 comment⌄</button>';
    if (state.comment) {
      html += '<div class="comment-card"><span class="quote">' + escapeHtml(thread.highlight) + '</span><button class="comment-preview" data-action="reply">' + avatar("an") + escapeHtml(thread.comment) + "</button></div>";
    }
    html += "</div>";
    state.messages.forEach(function (msg) {
      if (msg.kind === "answer") {
        html += '<div class="message answer"><span class="message-avatar ai">AⅠ</span><p>' + escapeHtml(msg.text) + "</p></div>";
      } else if (msg.kind === "ask") {
        html += '<div class="message"><div class="message-avatar">' + avatar("ks") + "</div><p>" + escapeHtml(msg.text) + "</p></div>";
      } else {
        html += '<div class="new-message">' + avatar("ks") + escapeHtml(msg.text || msg) + "</div>";
      }
    });
    html += avatar("ks");
    if (state.menu === "reply") {
      html += '<div class="reply"><textarea id="cc-draft" placeholder="Reply to thread…">' + escapeHtml(state.draft) + '</textarea><button data-action="send">Send ↗</button></div>';
    }
    html += '<div class="quick-ask" aria-label="Quick questions">';
    currentAsks().forEach(function (ask, i) {
      html += '<button type="button" class="ask-chip" data-ask="' + i + '">' + escapeHtml(ask.q) + "</button>";
    });
    html += "</div>";
    $("#cc-conversation").innerHTML = html;
    var draft = $("#cc-draft");
    if (draft) draft.focus();
  }

  function editorTabs() {
    if (inLibrary()) return ["Prompt"];
    return ["Overview"].concat(currentThread().tabs);
  }

  function copyButton() {
    return '<button type="button" class="copy-prompt" data-action="copy-prompt" aria-live="polite">' + (state.copied ? "Copied ✓" : "Copy Prompt") + "</button>";
  }

  function jumpLink(system) {
    var jump = system.jump;
    var extra = jump.external ? ' target="_blank" rel="noopener noreferrer"' : "";
    var hidden = jump.external ? '<span class="visually-hidden"> (opens in a new tab)</span>' : "";
    return '<a class="jump-cta" href="' + jump.href + '"' + extra + ">" + escapeHtml(jump.label) + hidden + "</a>";
  }

  function renderPromptEditor() {
    var prompt = currentPrompt();
    var tabs = '<button class="selected" data-tab="Prompt">Prompt</button>';
    $("#cc-tabs").innerHTML = tabs;
    $("#cc-mobile-tabs").innerHTML = tabs;
    $("#cc-diff-head").innerHTML = '<span>Prompt</span>' + copyButton();
    var html = '<div class="prompt-pane">';
    html += '<pre class="prompt-text" tabindex="0">' + escapeHtml(prompt.prompt) + "</pre>";
    html += "</div>";
    $("#cc-editor-scroll").innerHTML = html;
    $("#cc-editor-scroll").classList.add("prompt-scroll");
  }

  function renderEditor() {
    $("#cc-editor-scroll").classList.remove("prompt-scroll");
    if (inLibrary()) {
      renderPromptEditor();
      return;
    }
    var thread = currentThread();
    var system = currentSystem();
    var tabsList = editorTabs();
    if (tabsList.indexOf(state.tab) === -1) state.tab = "Overview";
    var tabs = tabsList.map(function (tab) {
      return '<button class="' + (state.tab === tab ? "selected" : "") + '" data-tab="' + escapeHtml(tab) + '">' + escapeHtml(tab) + "</button>";
    }).join("");
    $("#cc-tabs").innerHTML = tabs;
    $("#cc-mobile-tabs").innerHTML = tabs;
    if (state.tab === "Overview") {
      var overview = system.overview;
      $("#cc-diff-head").innerHTML = "Overview";
      var overviewHtml = '<div class="overview-card">';
      overviewHtml += '<p class="overview-status">' + escapeHtml(overview.status) + "</p>";
      overviewHtml += "<p>" + escapeHtml(overview.summary) + "</p>";
      overviewHtml += '<div class="overview-pills">';
      overview.stack.forEach(function (item) {
        overviewHtml += "<span>" + escapeHtml(item) + "</span>";
      });
      overviewHtml += "</div><ul>";
      overview.highlights.forEach(function (item) {
        overviewHtml += "<li>" + escapeHtml(item) + "</li>";
      });
      overviewHtml += "</ul>" + jumpLink(system) + "</div>";
      $("#cc-editor-scroll").innerHTML = overviewHtml;
      return;
    }
    var file = thread.files[state.tab] || thread.files[thread.tabs[0]];
    var head = file.head;
    if (state.tab === "Changes") {
      head = file.head + ' <span class="green">' + file.plus + '</span> <span class="coral">' + file.minus + '</span> <button data-menu="revision">⌄</button>';
    } else {
      head = escapeHtml(file.head) + ' <button data-menu="files">⌄</button>';
    }
    $("#cc-diff-head").innerHTML = head;
    var openFile = state.tab === "Changes" ? thread.file : state.tab;
    var html = '<div class="file-label"><u>' + escapeHtml(openFile) + "</u> <span>" + escapeHtml(thread.path) + '</span><button data-menu="files">⌄</button></div>';
    html += '<div class="code-box" spellcheck="false">';
    file.blocks.forEach(function (block, blockIndex) {
      if (blockIndex) html += '<div class="code-divider"></div>';
      block.lines.forEach(function (line, i) {
        var cls = "code-row";
        if (state.tab === "Changes" && block.deleted && block.deleted.indexOf(i) !== -1) cls += " deleted";
        if (state.tab === "Changes" && block.inserted && block.inserted.indexOf(i) !== -1) cls += " inserted";
        html += '<div class="' + cls + '"><span class="line-number">' + (i === 0 && blockIndex === 0 ? "↥" : block.start + i) + "</span>" + highlight(line) + "</div>";
      });
    });
    html += "</div>";
    $("#cc-editor-scroll").innerHTML = html;
  }

  function renderChrome() {
    var thread = currentThread();
    var system = currentSystem();
    var jumpInfo = currentJump();
    $("#cc-title").textContent = inLibrary() ? currentPrompt().label : thread.title;
    ["#cc-jump", "#cc-jump-desktop"].forEach(function (sel) {
      var jump = $(sel);
      if (!jump) return;
      jump.href = jumpInfo.href;
      jump.textContent = jumpInfo.label;
      if (jumpInfo.external) {
        jump.target = "_blank";
        jump.rel = "noopener noreferrer";
      } else {
        jump.removeAttribute("target");
        jump.removeAttribute("rel");
      }
    });
    $(".window").classList.toggle("expanded", state.expanded);
    $(".window").classList.toggle("no-sidebar", !state.sidebar);
    $(".window").setAttribute("data-pane", state.pane);
    $("#cc-search").classList.toggle("hidden", !state.search);
    $("#cc-footer-branch").innerHTML = "▱ " + escapeHtml(inLibrary() ? "Prompt Library" : system.label) + ' <span class="muted">/ main</span> <span class="green">+6</span><span class="coral">−4</span><span class="faint"> ♧</span><span class="push">◉ <span class="indigo">♧</span> Trace　AⅠ ANA　▱ <button type="button" title="Reply" data-action="reply">➤</button></span>';
    $all(".pane-switch button").forEach(function (btn) {
      btn.classList.toggle("selected", btn.getAttribute("data-pane") === state.pane);
    });
    var following = $("#cc-following");
    if (state.following >= 0) {
      following.classList.remove("hidden");
      following.innerHTML = "Following " + escapeHtml(people[state.following].name) + ' <button data-action="unfollow">×</button>';
    } else {
      following.classList.add("hidden");
      following.innerHTML = "";
    }
    renderPopover();
  }

  function renderPopover() {
    var pop = $("#cc-popover");
    if (!state.menu || state.menu === "reply") {
      pop.classList.add("hidden");
      pop.innerHTML = "";
      return;
    }
    pop.classList.remove("hidden");
    pop.classList.toggle("account", state.menu === "account");
    var html = '<button class="close" data-action="close-menu">×</button>';
    if (state.menu === "share") {
      html += "<strong>Share workspace</strong><p>A local demonstration of selected systems.</p><button data-action=\"copied\">Copy demo link</button>";
    } else if (state.menu === "copied") {
      html += "<p>Demo link copied</p>";
    } else if (state.menu.indexOf("person") === 0) {
      var idx = Number(state.menu.slice(-1));
      html += avatar(people[idx].id) + "<p>" + escapeHtml(people[idx].name) + '</p><button data-action="unfollow">Stop following</button>';
    } else if (["files", "revision", "branches"].indexOf(state.menu) !== -1) {
      editorTabs().forEach(function (tab) {
        html += '<button data-tab="' + escapeHtml(tab) + '">' + escapeHtml(tab) + "</button>";
      });
    } else if (state.menu === "comments") {
      html += "<strong>Thread comments</strong><button data-action=\"reply\">" + escapeHtml(currentThread().comment) + "</button>";
    } else {
      html += "<strong>" + (state.menu === "account" ? "khairulshafiq" : (inLibrary() ? "Prompt Library" : "Threads")) + '</strong><button data-action="reset">Reset demonstration</button>';
      if (inLibrary()) {
        prompts.forEach(function (prompt) {
          html += '<button data-prompt="' + prompt.id + '">' + escapeHtml(prompt.label) + "</button>";
        });
      } else {
        currentSystem().threads.forEach(function (thread) {
          html += '<button data-thread="' + thread.id + '">' + escapeHtml(thread.title) + "</button>";
        });
      }
    }
    pop.innerHTML = html;
  }

  function render() {
    renderSidebar();
    renderConversation();
    renderEditor();
    renderChrome();
  }

  function selectThread(id) {
    var found = findThread(id);
    if (!found) return;
    state.promptId = "";
    state.copied = false;
    state.systemId = found.system.id;
    state.threadId = found.thread.id;
    state.tab = "Overview";
    state.messages = [];
    state.asked = [];
    state.menu = "";
    if (window.matchMedia("(max-width: 1020px)").matches) state.pane = "trace";
    render();
  }

  function selectPrompt(id) {
    var prompt = prompts.filter(function (p) { return p.id === id; })[0];
    if (!prompt) return;
    state.promptId = prompt.id;
    state.copied = false;
    state.tab = "Prompt";
    state.messages = [];
    state.asked = [];
    state.menu = "";
    if (window.matchMedia("(max-width: 1020px)").matches) state.pane = "trace";
    render();
  }

  function markCopied() {
    state.copied = true;
    renderEditor();
    window.setTimeout(function () {
      if (!state.copied) return;
      state.copied = false;
      if (inLibrary()) renderEditor();
    }, 1800);
  }

  function copyCurrentPrompt() {
    if (!inLibrary()) return;
    var text = currentPrompt().prompt;
    function fallback() {
      var area = document.createElement("textarea");
      area.value = text;
      area.setAttribute("readonly", "");
      area.style.position = "fixed";
      area.style.left = "-9999px";
      document.body.appendChild(area);
      area.select();
      try { document.execCommand("copy"); } catch (err) {}
      document.body.removeChild(area);
      markCopied();
    }
    if (navigator.clipboard && navigator.clipboard.writeText) {
      navigator.clipboard.writeText(text).then(markCopied).catch(fallback);
    } else {
      fallback();
    }
  }

  function reset() {
    state.systemId = "m365";
    state.threadId = "forwarding";
    state.promptId = "";
    state.tab = "Overview";
    state.comment = true;
    state.expanded = false;
    state.sidebar = true;
    state.search = false;
    state.query = "";
    state.menu = "";
    state.following = -1;
    state.pane = "trace";
    state.draft = "";
    state.messages = [];
    state.asked = [];
    state.copied = false;
    var input = $("#cc-query");
    if (input) input.value = "";
    render();
  }

  root.addEventListener("click", function (event) {
    var btn = event.target.closest("button");
    if (!btn || !root.contains(btn)) return;
    if (btn.dataset.thread) return selectThread(btn.dataset.thread);
    if (btn.dataset.prompt) return selectPrompt(btn.dataset.prompt);
    if (btn.dataset.system) {
      var system = systems.filter(function (s) { return s.id === btn.dataset.system; })[0];
      if (system) selectThread(system.threads[0].id);
      return;
    }
    if (btn.dataset.tab) {
      state.tab = btn.dataset.tab;
      state.menu = "";
      if (window.matchMedia("(max-width: 1020px)").matches) state.pane = "code";
      render();
      return;
    }
    if (btn.dataset.ask) {
      var ask = currentAsks()[Number(btn.dataset.ask)];
      if (ask && state.asked.indexOf(ask.q) === -1) {
        state.asked.push(ask.q);
        state.messages.push({ kind: "ask", text: ask.q });
        state.messages.push({ kind: "answer", text: ask.a });
      }
      renderConversation();
      var pane = root.querySelector(".conversation");
      if (pane) pane.scrollTop = pane.scrollHeight;
      return;
    }
    if (btn.dataset.pane) {
      state.pane = btn.dataset.pane;
      renderChrome();
      return;
    }
    if (btn.dataset.menu) {
      state.menu = state.menu === btn.dataset.menu ? "" : btn.dataset.menu;
      renderChrome();
      return;
    }
    var action = btn.dataset.action;
    if (action === "toggle-sidebar") { state.sidebar = !state.sidebar; renderChrome(); }
    if (action === "toggle-search") { state.search = !state.search; renderChrome(); if (state.search) $("#cc-query").focus(); }
    if (action === "close-search") { state.search = false; state.query = ""; $("#cc-query").value = ""; render(); }
    if (action === "toggle-comment") { state.comment = !state.comment; renderConversation(); }
    if (action === "reply") { state.menu = "reply"; renderConversation(); renderChrome(); }
    if (action === "send") {
      var draft = $("#cc-draft");
      var text = draft ? draft.value.trim() : "";
      if (text) state.messages.push({ kind: "user", text: text });
      state.draft = "";
      state.menu = "";
      renderConversation();
      renderChrome();
    }
    if (action === "expand") { state.expanded = !state.expanded; renderChrome(); }
    if (action === "reset") reset();
    if (action === "close-menu") { state.menu = ""; renderChrome(); }
    if (action === "copy-prompt") {
      copyCurrentPrompt();
      return;
    }
    if (action === "copied") {
      if (navigator.clipboard && navigator.clipboard.writeText) {
        navigator.clipboard.writeText(window.location.origin + window.location.pathname + "#build");
      }
      state.menu = "copied";
      renderChrome();
    }
    if (action === "unfollow") { state.following = -1; state.menu = ""; renderChrome(); }
    if (action === "follow") {
      var index = Number(btn.dataset.person);
      state.following = state.following === index ? -1 : index;
      state.menu = state.menu === "person" + index ? "" : "person" + index;
      renderChrome();
    }
    if (action === "toggle-changes") {
      if (inLibrary()) return;
      var thread = currentThread();
      state.tab = state.tab === "Changes" ? thread.tabs[1] : "Changes";
      renderEditor();
      renderChrome();
    }
  });

  root.addEventListener("input", function (event) {
    if (event.target.id === "cc-query") {
      state.query = event.target.value;
      renderSidebar();
    }
    if (event.target.id === "cc-draft") state.draft = event.target.value;
  });

  root.addEventListener("keydown", function (event) {
    if (event.key === "Escape") {
      state.menu = "";
      state.expanded = false;
      state.search = false;
      render();
    }
  });

  render();
})();
