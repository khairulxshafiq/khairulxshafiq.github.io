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

  var state = {
    systemId: "m365",
    threadId: "forwarding",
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
    asked: []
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
      html += '<button class="side-row' + (open ? " active" : "") + '" data-system="' + system.id + '"><span>' + (open ? "⌄" : "♧") + "</span>" + escapeHtml(system.label) + "</button>";
      if (open) {
        system.threads.forEach(function (thread, i) {
          if (!matchesQuery(thread.title) && !matchesQuery(system.label)) return;
          html += '<button class="side-row nested' + (thread.id === state.threadId ? " active" : "") + '" data-thread="' + thread.id + '"><span>' + (i === 0 ? "♧" : "〉") + "</span>" + escapeHtml(thread.title) + (i === 0 ? "<b>◦</b>" : "") + "</button>";
        });
      }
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

  function renderConversation() {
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
    currentSystem().asks.forEach(function (ask, i) {
      html += '<button type="button" class="ask-chip" data-ask="' + i + '">' + escapeHtml(ask.q) + "</button>";
    });
    html += "</div>";
    $("#cc-conversation").innerHTML = html;
    var draft = $("#cc-draft");
    if (draft) draft.focus();
  }

  function editorTabs() {
    return ["Overview"].concat(currentThread().tabs);
  }

  function jumpLink(system) {
    var jump = system.jump;
    var extra = jump.external ? ' target="_blank" rel="noopener noreferrer"' : "";
    var hidden = jump.external ? '<span class="visually-hidden"> (opens in a new tab)</span>' : "";
    return '<a class="jump-cta" href="' + jump.href + '"' + extra + ">" + escapeHtml(jump.label) + hidden + "</a>";
  }

  function renderEditor() {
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
    $("#cc-title").textContent = thread.title;
    ["#cc-jump", "#cc-jump-desktop"].forEach(function (sel) {
      var jump = $(sel);
      if (!jump) return;
      jump.href = system.jump.href;
      jump.textContent = system.jump.label;
      if (system.jump.external) {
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
    $("#cc-footer-branch").innerHTML = "▱ " + escapeHtml(system.label) + ' <span class="muted">/ main</span> <span class="green">+6</span><span class="coral">−4</span><span class="faint"> ♧</span><span class="push">◉ <span class="indigo">♧</span> Trace　AⅠ ANA　▱ <button type="button" title="Reply" data-action="reply">➤</button></span>';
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
      html += "<strong>" + (state.menu === "account" ? "khairulshafiq" : "Threads") + '</strong><button data-action="reset">Reset demonstration</button>';
      currentSystem().threads.forEach(function (thread) {
        html += '<button data-thread="' + thread.id + '">' + escapeHtml(thread.title) + "</button>";
      });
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
    state.systemId = found.system.id;
    state.threadId = found.thread.id;
    state.tab = "Overview";
    state.messages = [];
    state.asked = [];
    state.menu = "";
    if (window.matchMedia("(max-width: 1020px)").matches) state.pane = "trace";
    render();
  }

  function reset() {
    state.systemId = "m365";
    state.threadId = "forwarding";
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
    var input = $("#cc-query");
    if (input) input.value = "";
    render();
  }

  root.addEventListener("click", function (event) {
    var btn = event.target.closest("button");
    if (!btn || !root.contains(btn)) return;
    if (btn.dataset.thread) return selectThread(btn.dataset.thread);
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
      var ask = currentSystem().asks[Number(btn.dataset.ask)];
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
