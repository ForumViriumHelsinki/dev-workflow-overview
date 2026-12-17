export interface TooltipDetail {
  text: string;
  gate?: boolean;
}

export interface DocGap {
  missing: string[];
  suggestedLocation?: string;
}

export interface AutomationOpportunity {
  what: string;
  blockedBy?: string;
}

export interface TooltipData {
  title: string;
  subtitle: string;
  body: string;
  details: (string | TooltipDetail)[];
  docGap?: DocGap;
  automationOpportunity?: AutomationOpportunity;
}

export const tooltips: Record<string, TooltipData> = {
  /* ─────────────── Setup: Inception ─────────────── */
  kickoff: {
    title: "Kick-off Brief",
    subtitle: "Setup — Align before coding",
    body: "A lightweight document capturing problem statement, stakeholders, success criteria, and rough scope before any implementation starts. Today this is ad-hoc — sometimes a Podio note, sometimes a Slack thread, sometimes nothing written down at all.",
    details: [
      "Should live with the project from day one",
      "Links the GitHub project to the broader business goal",
      "Makes it obvious when scope drifts mid-implementation",
    ],
    docGap: {
      missing: [
        "Kick-off brief template (1-page)",
        "Stakeholder interview checklist",
      ],
      suggestedLocation:
        "ForumViriumHelsinki/.github → .github/templates/kickoff-brief.md",
    },
  },
  prdadr: {
    title: "PRD / ADR",
    subtitle: "Setup — Record requirements and decisions",
    body: "Product Requirements Documents and Architecture Decision Records describe what we're building and why. The infrastructure repo has an ADR template, an ADR issue form, CI that assigns ADR numbers when the PR opens, and a generated ADR index. Other repos follow the blueprint layout (docs/prds/, docs/adrs/) where it was set up; there is no org-wide PRD template.",
    details: [
      "PRDs: what and why (feature-level)",
      "ADRs: significant architecture decisions with context and trade-offs",
      "Numbered sequentially so decisions stay ordered",
    ],
    docGap: {
      missing: [
        "Org-wide PRD template",
        "Org-wide ADR template (the infrastructure repo's docs/adr/template.md is a starting point)",
      ],
      suggestedLocation:
        "ForumViriumHelsinki/.github → .github/templates/ (synced into app repos)",
    },
  },
  projectboard: {
    title: "Project Board",
    subtitle: "Setup — Track work in GitHub Projects",
    body: "Each new project is added to an org-wide GitHub Project (e.g. ICT, Platform Automation, R4C). Issues and PRs get routed via the project:* labels defined by the metadata-hygiene rule.",
    details: [
      "One org project per programme — labels drive routing automatically",
      "Issues inherit project via project:* label on creation",
      "reusable-issue-labels adds type, area: and core: routing labels and clears blocked when blockers close",
      "Waiting labels (needs:human, needs:decision, blocked) keep unattended agents off an issue",
      "Labels are declared in infrastructure github/labels.tf; undeclared ones are deleted",
      "Post-merge checks go on one verification-queue issue, not an issue each",
      "GitHub Projects status syncs to Podio through podio-bridge",
    ],
  },

  /* ─────────────── Setup: Provision ─────────────── */
  repoprovision: {
    title: "Repo from Template",
    subtitle: "Setup — Bootstrap a new application repo",
    body: "New application repos are declared in the infrastructure repo's github/repos.json and created by Terraform from the fvh-app-template template repo (ADR-0038). The template seeds the standard layout at creation time, and Terraform opens bootstrap issues for the steps the template cannot do.",
    details: [
      "Request via the 01-create-github-repository issue form",
      "Template seeds: reusable-workflow callers, Dockerfile, deploy/values.yaml, release-please, pre-commit, .claude/, CLAUDE.md, BOOTSTRAP.md",
      "Topics on the repo grant org secrets (e.g. claude, release-please)",
      "Should register a project:* label to auto-route its issues",
      "Team membership and repo access are Terraform too (ADR-0044), requested with the 12-github-access form",
    ],
    automationOpportunity: {
      what: "A reconciler that keeps existing repos in line with the template and wires the infra side (ArgoCD Application, project label) from the repo declaration (ADR-0040).",
      blockedBy:
        "ADR-0040 is still Proposed; template changes reach only newly created repos.",
    },
  },
  gcpprovision: {
    title: "GCP + CloudSQL + DNS",
    subtitle: "Setup — Infrastructure request via Terraform",
    body: "Cloud resources (service accounts, CloudSQL databases, DNS records) are requested via infrastructure-repo issue templates, then provisioned via Terraform Cloud workspaces. Applies are gated by human review.",
    details: [
      { text: "Issue forms: 03-provision-cloudsql-database, 04-manage-secrets, 06-request-dns-record (12 forms in total)", gate: true },
      "Each form has an agent playbook in the infrastructure repo, so an assigned agent can draft the PR",
      { text: "Terraform Cloud plan → review → apply", gate: true },
      "Workload Identity wires pods to GCP service accounts",
      "Secrets provisioned into Google Secret Manager for External Secrets to sync",
    ],
  },
  dedicatedproject: {
    title: "Dedicated GCP Project",
    subtitle: "Setup — Isolate a technically complex project",
    body: "A project with its own cloud footprint, external partners or handover obligations gets a dedicated GCP project instead of sharing the platform project (ADR-0047). Its Terraform Cloud workspace authenticates through the Terraform identity project with per-workspace plan and apply identities (ADR-0050). ALEX is the first (ADR-0048).",
    details: [
      { text: "Workspaces declared in gcp-identities/tfc-workspaces.json; scripts check, apply and scaffold them", gate: true },
      "Plan and apply run as separate service accounts via Workload Identity Federation",
      "Billing stays on the FVH billing account; cost labels apply as everywhere else",
      "Partners can develop against their own template, e.g. ALEX-LDT/fvh-development-template",
    ],
    automationOpportunity: {
      what: "Create the project, workspace and identities from one declaration instead of a sequence of PRs and administrator grants.",
      blockedBy: "ADR-0047, ADR-0048 and ADR-0050 are Proposed; some org-level grants need an organisation administrator.",
    },
  },
  argocdprovision: {
    title: "ArgoCD Application",
    subtitle: "Setup — Register app for GitOps deployment",
    body: "For each application, a matching ArgoCD Application manifest is added to infrastructure/argocd/apps/templates/. It references the shared helm-webapp chart plus the app's own deploy/values.yaml.",
    details: [
      "Multi-source: Helm chart from GHCR + values from app repo",
      "AppProject controls namespace and resource permissions",
      "Image Updater annotations configure auto-deploy behavior",
    ],
    automationOpportunity: {
      what: "Auto-generate the ArgoCD Application + AppProject entry from a small repo-level descriptor (name, namespace, image pattern) so the infra repo only needs a PR, not hand-crafted YAML.",
      blockedBy:
        "No descriptor schema agreed; conventions around namespace and project selection vary per app.",
    },
  },

  /* Stage 1: Develop */
  agentic: {
    title: "Agentic Development",
    subtitle: "Stage 1 — AI-first code generation",
    body: "Most code changes originate from AI agents rather than manual editing. Claude Code and Antigravity write code from GitHub issues, @-mentions, or direct prompts. The developer's role shifts to directing intent, reviewing output, and approving changes.",
    details: [
      "Claude Code runs in the terminal, the desktop app, or cloud sessions",
      "@claude on a GitHub issue triggers autonomous implementation",
      "Antigravity (Gemini) is the second supported agent; rulesync generates its rules",
      "MCP integrations connect agents to Sentry, GitHub, and more",
      "Project rules in .claude/rules/ constrain agent behavior per repo",
    ],
  },
  plugins: {
    title: "Claude Plugins",
    subtitle: "Stage 1 — Standards enforcement at generation time",
    body: "Plugin skills guide AI agents as they write code. Instead of catching problems later in CI, the plugins ensure standards are followed during code generation — container patterns, commit conventions, testing strategies, Helm values, and more.",
    details: [
      "Plugins cover: git, containers, Terraform, Kubernetes, testing, CI/CD",
      "Skills like deploy-values.md teach Claude correct Helm patterns",
      "Pre-commit, conventional commits, and branch naming enforced inline",
      "Custom marketplace: laurigates/claude-plugins",
      "This is why human review can be quick — standards are built in",
    ],
  },
  skaffold: {
    title: "Skaffold Dev",
    subtitle: "Stage 1 — Local development loop",
    body: "For changes that need local testing, Skaffold watches source files and auto-redeploys to a local kind or k3d cluster created with ctlptl, with a local image registry. Changes appear in seconds.",
    details: [
      "File sync copies changed files without rebuilding the image",
      "Cluster and registry from the infrastructure repo's dev/ setup; OrbStack or Docker as the container runtime",
      "Mimics production environment for realistic local testing",
    ],
  },

  /* Stage 2: Commit & Push */
  precommit: {
    title: "Pre-commit Hooks",
    subtitle: "Stage 2 — Local quality gate",
    body: "Before any commit is created, pre-commit hooks catch issues locally. This prevents broken code from reaching GitHub and wasting CI minutes.",
    details: [
      {
        text: "Gitleaks scans for accidentally committed secrets",
        gate: true,
      },
      {
        text: "Terraform fmt/validate checks infrastructure code",
        gate: true,
      },
      { text: "YAML linting, Helm lint, Trivy IaC scanning", gate: true },
      { text: "Runs automatically — no developer action needed" },
    ],
  },
  conventional: {
    title: "Conventional Commits",
    subtitle: "Stage 2 — Structured commit messages",
    body: 'Every commit follows type(scope): description format. This drives automated versioning — "feat:" bumps minor, "fix:" bumps patch. AI agents follow this convention automatically via plugin rules.',
    details: [
      "feat: → minor version bump (new feature)",
      "fix: → patch version bump (bug fix)",
      "chore:, docs:, refactor: → no version bump",
      "BREAKING CHANGE in footer → major version bump",
      "PR titles also enforced — auto-fixed if wrong",
    ],
  },
  pr: {
    title: "Pull Request",
    subtitle: "Stage 2 — Review gate",
    body: "All changes to main go through a Pull Request. Opening a PR triggers the full suite of automated checks, AI review, and enables human review. This is the gateway to the release pipeline.",
    details: [
      "Opening a PR triggers all CI checks + Claude review automatically",
      "PR titles must follow conventional commit format",
      "Labels, assignees, and milestones tracked for hygiene",
      "Checks come from the org's reusable workflows in ForumViriumHelsinki/.github",
    ],
  },

  /* Stage 3: AI Review */
  claudereview: {
    title: "Claude PR Review",
    subtitle: "Stage 3 — Automated code review",
    body: "Every PR is automatically reviewed by Claude when opened or updated. It examines the diff, checks against project rules, and leaves actionable review comments. Bot PRs and release-please PRs are skipped.",
    details: [
      "Triggers on PR open, synchronize, and reopen events",
      "Concurrent reviews with cancel-in-progress for rapid iteration",
      "Bot actors are skipped with a green check unless listed in allowed_bots",
      "A blocking finding must cite a file, tool output or CI result from the run",
      "Infrastructure CI fails a change that would leave a repo with a Claude or release-please caller but no secret grant",
      "Review prompt is configurable per repository",
      "Uses the same project rules that guided code generation",
    ],
  },
  conventionalfix: {
    title: "Conventional Commit Title Enforcer",
    subtitle: "Stage 3 — Auto-fix PR titles",
    body: "If a PR title doesn't follow conventional commit format, this workflow automatically fixes it. Since PR titles become commit messages on merge (and drive versioning), this ensures correct automated releases.",
    details: [
      "Runs on every PR open and title edit",
      "Rewrites titles to feat:, fix:, chore:, etc. format",
      "Critical for release-please to calculate version bumps correctly",
      "No model: a github-script verb map, so it is deterministic",
      "Opt-in: parse check of the squash commit message for PR_BODY repos",
      "Opt-in: rejects closes #N in commit messages, which would close issues on merge",
    ],
  },
  humanreview: {
    title: "Human Review",
    subtitle: "Stage 3 — Efficient oversight",
    body: "The developer reviews changes, but doesn't need to go line-by-line. Since Claude plugins enforce standards during generation and automated gates catch regressions, human review focuses on intent, architecture, and business logic.",
    details: [
      "Standards already enforced by plugin skills at generation time",
      "Security scanning, linting, and tests run in parallel",
      "Claude's PR review highlights key concerns",
      "Developer focuses on: does this solve the right problem?",
      "Much faster than traditional code review",
    ],
  },

  /* Stage 4: CI Gates */
  securitygates: {
    title: "Security Gates",
    subtitle: "Stage 4 — Automated vulnerability detection",
    body: "Three Claude scanning workflows run on every PR, each against a different attack surface, and public repos add a deterministic gitleaks scan. They can optionally block merges on high or critical findings.",
    details: [
      {
        text: "reusable-security-secrets.yml — leaked API keys, tokens, private keys, hardcoded credentials",
        gate: true,
      },
      {
        text: "reusable-security-deps.yml — dependency CVE audit via npm/bun/pip/cargo native tools",
        gate: true,
      },
      {
        text: "reusable-security-owasp.yml — OWASP Top 10 2021 static analysis (A01–A10)",
        gate: true,
      },
      {
        text: "All 3 use Claude (Opus 5.5, low effort) and publish findings to the job summary and PR file annotations",
      },
      {
        text: "reusable-gitleaks.yml — gitleaks over the tree for public repos; config read from the base commit so a PR cannot allowlist its own leak",
        gate: true,
      },
      { text: "Optional fail-on-high (deps) and fail-on-critical (OWASP) to block merges" },
    ],
  },
  qualitygates: {
    title: "Quality Gates",
    subtitle: "Stage 4 — Code quality enforcement",
    body: "Three quality-focused workflows detect patterns that hurt maintainability. Each targets a specific class of issues found in real codebases.",
    details: [
      {
        text: "reusable-quality-code-smell.yml — long functions, deep nesting, magic numbers, empty catches",
        gate: true,
      },
      {
        text: "reusable-quality-async.yml — unhandled promise rejections, missing .catch(), fire-and-forget",
        gate: true,
      },
      {
        text: "reusable-quality-typescript.yml — explicit any, @ts-ignore, non-null assertions",
        gate: true,
      },
      { text: "Severity thresholds configurable per repo" },
      { text: "Claude (Opus 5.5, low effort); findings go to the job summary and PR file annotations" },
      { text: "Code smell skips draft PRs and cancels runs superseded by a new push" },
    ],
  },
  a11ygates: {
    title: "Accessibility Gates",
    subtitle: "Stage 4 — Inclusive by default",
    body: "Two accessibility workflows ensure web applications meet standards. Running these in CI means accessibility is verified on every change, not just during periodic audits.",
    details: [
      {
        text: "reusable-a11y-aria.yml — validates ARIA role values, required attributes, state management",
        gate: true,
      },
      {
        text: "reusable-a11y-wcag.yml — WCAG 2.1 Levels A, AA, AAA: contrast, keyboard, focus visible",
        gate: true,
      },
      {
        text: "Claude (Opus 5.5, low effort); findings go to the job summary and PR file annotations",
      },
      { text: "Skip draft PRs and cancel runs superseded by a new push" },
    ],
  },

  /* Stage 5: Release */
  releaseplease: {
    title: "release-please",
    subtitle: "Stage 5 — Automated versioning",
    body: "When commits land on main, release-please reads conventional commit messages and creates a Release PR with the correct version bump and generated changelog. Merging it publishes a GitHub Release.",
    details: [
      "Changelog auto-generated from commit messages",
      "Supports linked versions across monorepo packages",
      "Manages extra-files for version references in configs",
      "Tag format: .*-v(\\d+.\\d+.\\d+) for Docker metadata",
      "Runs with a GitHub App token so release PRs trigger CI",
      "Reports a releasable push that produced no release PR, and a merged release PR left untagged",
      { text: "Check release PRs for closes #N copied from commit trailers before merging", gate: true },
    ],
  },
  containerbuild: {
    title: "Container Build",
    subtitle: "Stage 5 — Build-once pattern",
    body: "When a release-please PR is open, a pre-release image is built with :next-{version} tag and pushed to GHCR. This means the image is ready before the release is even approved.",
    details: [
      { text: "Multi-stage Dockerfiles for minimal, secure images" },
      { text: "Non-root users enforced in all containers", gate: true },
      { text: "Trivy scans the final image for vulnerabilities", gate: true },
      { text: "Images pushed to ghcr.io/forumviriumhelsinki/*" },
    ],
  },
  promote: {
    title: "Image Promotion",
    subtitle: "Stage 5 — Seconds, not minutes",
    body: "When the Release PR merges and a GitHub Release is published, the pre-built :next image is retagged with the final semver version. No rebuild — just a manifest-only retag operation.",
    details: [
      "Tags: :latest, :1.2.3, :1.2, :1, :sha-abc1234",
      "Falls back to full rebuild if pre-built not found",
      "Cosign signs the released image",
      "Release takes seconds instead of minutes",
    ],
  },

  /* Stage 6: Deploy */
  imageupdater: {
    title: "ArgoCD Image Updater",
    subtitle: "Stage 6 — Zero-touch deployment",
    body: "Image Updater watches GHCR continuously. When a new semver tag appears, it pushes the updated tag to an image-updater branch of the app repo, and an auto-merge workflow opens and merges the PR with a GitHub App token.",
    details: [
      'Commit message: "build: automatic update of {app}"',
      "Updates image.tag in deploy/values.yaml",
      "Auto-merge retries when a sibling update moves the base branch",
      "Webhook-triggered updates instead of polling: ADR-0032, Proposed",
      "No human intervention for routine deployments",
    ],
  },
  argocd: {
    title: "ArgoCD (GitOps)",
    subtitle: "Stage 6 — Declarative deployment",
    body: "ArgoCD watches Git and ensures the Kubernetes cluster matches the desired state. If someone changes something manually, ArgoCD reverts it. The infrastructure repo defines all apps via the App of Apps pattern.",
    details: [
      "Multi-source: Helm chart from GHCR + values from app repo",
      "Automatic sync ensures cluster always matches Git",
      "AppProject RBAC controls namespace and resource access",
      "Drift detection reverts manual changes",
    ],
  },
  helm: {
    title: "Helm Charts",
    subtitle: "Stage 6 — Shared templates",
    body: "The helm-webapp chart provides a standard template for all web applications. Each app just provides its own values.yaml. Charts are versioned OCI artifacts stored in GHCR.",
    details: [
      "helm-webapp is the primary shared chart",
      "Supports HTTPRoute, secrets, probes, autoscaling, cron jobs, PodDisruptionBudget, topology spread, GMP PodMonitoring",
      "Cloud SQL proxy injected by the Cloud SQL Proxy Operator (ADR-0051)",
      { text: "Migrations run as a pre-upgrade hook and must be backward compatible: old pods and rollbacks run against the new schema", gate: true },
      "Static sites deployed through the sites ApplicationSet (ADR-0046)",
      "Renovate keeps chart versions current in infrastructure repo",
      "Charts tested via chart-testing (ct.yaml) in CI",
    ],
  },

  /* Stage 7: Run */
  gke: {
    title: "GKE Autopilot",
    subtitle: "Stage 7 — Managed Kubernetes",
    body: "Applications run on GKE Autopilot. Google manages nodes, scaling, and cluster health — the team focuses on applications.",
    details: [
      "Autopilot = Google manages nodes and scaling automatically",
      "Envoy Gateway handles ingress (migrating from NGINX)",
      "A GKE Standard production cluster is proposed (ADR-0024)",
      "Complex projects get their own GCP project and Terraform workspace (ADR-0047, ADR-0050)",
      "Workload Identity connects pods to GCP securely",
      "Cloud SQL provides managed PostgreSQL",
    ],
  },
  secrets: {
    title: "Secrets & Config",
    subtitle: "Stage 7 — No secrets in Git",
    body: "Secrets live in Google Secret Manager. External Secrets Operator syncs them into Kubernetes Secrets automatically. Kyverno auto-injects imagePullSecrets.",
    details: [
      "Google Secret Manager is the single source for secrets",
      "External Secrets Operator creates K8s Secrets from GSM",
      "Workload Identity authenticates pods to GCP",
      "Kyverno auto-injects imagePullSecrets for GHCR",
      "Workloads that call GitHub mint GitHub App installation tokens at runtime",
    ],
  },
  featureflags: {
    title: "Feature Flags",
    subtitle: "Stage 7 — Safe rollouts",
    body: "GoFeatureFlag enables gradual rollouts without redeploying. Features can be toggled or rolled out to a percentage of users.",
    details: [
      "Self-hosted GoFeatureFlag (no vendor lock-in)",
      "OpenFeature SDK — standard API for flag evaluation",
      "Replaces environment-variable feature toggles",
      "Enables canary releases and A/B testing",
      "Flag changes are reported to Sentry, so errors line up with flips",
      "CI checks flag definitions against the deployed config (flag-drift)",
    ],
  },

  /* Stage 8: Monitor */
  sentry: {
    title: "Sentry",
    subtitle: "Stage 8 — Error monitoring",
    body: "Sentry captures runtime errors, performance issues, and unhandled exceptions. Each app has its own Sentry project, provisioned via Terraform.",
    details: [
      "Real-time alerts with full stack traces",
      "Performance monitoring with transaction tracing",
      "Sentry projects and alert rules managed via Terraform workspace",
      "Alerts post to Google Chat, including issues over 500 events a day",
      "Sentry alerts open GitHub issues through google-chat-agent",
      "MCP integration lets Claude query Sentry directly",
    ],
  },
  kyverno: {
    title: "Kyverno Policies",
    subtitle: "Stage 8 — Runtime security gate",
    body: "Kyverno validates and mutates resources inside the cluster. The validation policies run in Audit mode: violations are reported, not blocked. The mutation policies inject what every workload needs.",
    details: [
      "Audited: :latest tags, privilege escalation, read-only root filesystem, resource limits, required labels, Image Updater config",
      "Mutates: GHCR imagePullSecrets, namespace labels, Reloader for GoFeatureFlag, cost labels",
      { text: "Policy changes tested in CI with kyverno test; a policy without tests fails", gate: true },
    ],
    automationOpportunity: {
      what: "Switch audited policies to Enforce one at a time, so non-compliant workloads are rejected at admission.",
      blockedBy: "Existing workloads must first pass each policy's audit report.",
    },
  },
  autofix: {
    title: "Auto-Fix Agent",
    subtitle: "Stage 8 — Self-healing CI",
    body: "When a GitHub Actions workflow fails, this reusable workflow triggers Claude to analyze the failure logs. For auto-fixable issues (lint, type errors, formatting), it commits a fix. For design issues, it opens a GitHub issue with analysis.",
    details: [
      "Triggered by workflow_run failure event",
      "Auto-fixes: linting, type errors, formatting issues",
      "Opens issues for: infrastructure, permissions, design problems",
      "Flood guard: max 2 open auto-fix PRs at a time",
      "Deduplication: skips if recent fix(auto): commit exists",
      "Commits use fix(auto): prefix for traceability",
    ],
  },

  chatnotifications: {
    title: "Chat Notifications",
    subtitle: "Stage 8 — Delivery events in Google Chat",
    body: "google-chat-agent turns GitHub, ArgoCD and Terraform Cloud webhooks into Google Chat cards, routed per repository to the project's space (ADR-0031). The team sees a change move from PR to production without opening the tools.",
    details: [
      "PR cards with Approve and Merge buttons; compact cards for Renovate PRs",
      "Release cards with a Gemini summary and an interactive test checklist",
      "Pipeline cards correlate release, image, ArgoCD sync and health into one updating card",
      "Terraform Cloud run cards with plan summary and cost estimate",
      "Sentry alerts become GitHub issues",
    ],
  },

  /* ─────────────── Run: Operate ─────────────── */
  runbooks: {
    title: "Runbooks",
    subtitle: "Run — On-call procedures",
    body: "Step-by-step guides for handling common production incidents (pod crash loop, CloudSQL failover, expired certificate, DNS issue). Most apps have none. For platform incidents, agent skills in the infrastructure repo act as runbooks (ArgoCD sync failures, CA compromise, GCP abuse notices).",
    details: [
      "A runbook pairs a symptom with a diagnosis and a fix",
      "Should live in the app repo (or infra repo for shared services)",
      "Should be linked from the on-call handover doc",
    ],
    docGap: {
      missing: [
        "Runbook template (symptom → diagnosis → fix → escalation)",
        "Per-service runbooks for the top-5 alert types",
        "Runbook index linked from the infrastructure wiki",
      ],
      suggestedLocation:
        "Each app repo → docs/runbooks/ or infrastructure wiki /runbooks",
    },
  },
  alerting: {
    title: "Alerting",
    subtitle: "Run — Who gets paged for what",
    body: "Alerts exist and route to Google Chat, but paging policy and severity conventions are not formalized. It's unclear per-service who owns alerts after hours and at what threshold.",
    details: [
      "Sentry alerts and Cloud Monitoring uptime checks post to Google Chat",
      "Alert policies cover ArgoCD apps stuck Progressing over 30 min and Cloud SQL disk",
      "No shared convention for severity (P1/P2/P3) across apps",
      "No escalation path documented for off-hours incidents",
    ],
    docGap: {
      missing: [
        "Alert catalogue (what each alert means, who owns it); the definitions live in gcp/monitoring.tf",
        "Paging policy and severity definitions",
        "On-call rotation and escalation chain",
      ],
      suggestedLocation:
        "infrastructure.wiki /operations/alerting.md",
    },
  },
  backupdr: {
    title: "Backup / DR",
    subtitle: "Run — Restore procedures and targets",
    body: "CloudSQL is backed up by Google, but per-app restore procedures, RPO/RTO targets, and DR drills are not documented or rehearsed. Recovery from a destructive change depends on whoever is around.",
    details: [
      "Cloud SQL backups are configured in Terraform; per-instance retention varies",
      "Persistent volumes use the Retain reclaim policy (ADR-0033)",
      "Backup for GKE plan defined for the production cluster module",
      "No documented restore test schedule",
      "No agreed RPO/RTO per tier of service",
    ],
    docGap: {
      missing: [
        "Backup/DR policy (retention, RPO/RTO per service tier)",
        "Restore runbook (CloudSQL, Secret Manager, GKE state)",
        "DR drill schedule + result log",
      ],
      suggestedLocation:
        "infrastructure.wiki /operations/backup-dr.md",
    },
  },

  costattribution: {
    title: "Cost Attribution",
    subtitle: "Run — Who pays for what",
    body: "Every cost-incurring resource carries the project code it is billed to: cost-center and project-number on namespaces, cost_center and project on GCP resources. A monthly review attributes the GCP invoice to projects and decides on savings.",
    details: [
      { text: "Kyverno propagate-cost-labels copies namespace cost labels onto workloads", gate: true },
      "Only authoritative project codes are accepted; 291 and 800 are rejected",
      "fvh-cost-attribution builds the monthly PDF and spreadsheet from the BigQuery billing export",
      "Claude skills draft the review's findings and decisions; a person signs them off",
      "GitHub Actions spend is monitored, and non-critical workflows are shed before the org budget stops CI",
    ],
  },

  /* ─────────────── Evolve ─────────────── */
  evolveadr: {
    title: "ADR for Change",
    subtitle: "Evolve — Record significant redesigns",
    body: "When a service changes direction (new framework, new data model, new dependency), the reasoning should be captured as an ADR. A few repos follow this; most don't, so rationale is lost in PR descriptions.",
    details: [
      "ADRs preserve context for future maintainers",
      "Prevents re-litigating decisions already made",
      "Numbered sequentially per repo",
    ],
  },
  migration: {
    title: "Refactor / Migration",
    subtitle: "Evolve — Structured change playbook",
    body: "Migrations (framework upgrades, database schema changes, package replacements) frequently happen ad-hoc. There is no reusable playbook for shadow-mode / dual-write / cutover patterns, so each team reinvents the approach.",
    details: [
      "Shadow mode: run new alongside old, compare outputs",
      "Dual-write: write to both, read from old, then switch",
      "Cutover: flag-gated, reversible switch",
      "Schema: expand, then contract a release later; a rename is add, copy, switch, drop (helm-webapp migrations rule)",
    ],
    docGap: {
      missing: [
        "Migration playbook covering shadow/dual-write/cutover patterns (schema rule exists only in the helm-webapp chart)",
        "Checklist for destructive migrations (feature flag, backup, rollback plan)",
        "Case studies from past migrations",
      ],
      suggestedLocation:
        "ForumViriumHelsinki/.github → .github/docs/migration-playbook.md",
    },
  },
  breakingchange: {
    title: "Breaking-Change Policy",
    subtitle: "Evolve — Deprecation windows for consumers",
    body: "Breaking changes to APIs, schemas, or shared libraries have no org-wide policy for notice periods, deprecation headers, or consumer sign-off. This makes cross-service evolution risky.",
    details: [
      "Applies to: HTTP APIs, shared libraries, Helm chart interfaces, event schemas",
      "Should specify minimum notice, how to signal deprecation, how to verify consumers migrated",
      "Should pair with the deprecation-notice template",
    ],
    docGap: {
      missing: [
        "Breaking-change policy (minimum deprecation window, notice format)",
        "Deprecation header convention for HTTP APIs",
        "Consumer acknowledgment checklist before removal",
      ],
      suggestedLocation:
        "ForumViriumHelsinki/.github → .github/docs/breaking-change-policy.md",
    },
  },

  /* ─────────────── Sunset: Deprecate ─────────────── */
  deprecationnotice: {
    title: "Deprecation Notice",
    subtitle: "Sunset — Announce the sunset date",
    body: "Before a service is decommissioned, users and dependent teams need a visible notice with a sunset date. Today this is handled ad-hoc — sometimes a Slack message, sometimes a README edit, sometimes nothing.",
    details: [
      "Should appear in-app (banner) and in the repo README",
      "Links to the replacement and migration guide",
      "Gives time proportional to the blast radius",
    ],
    docGap: {
      missing: [
        "Deprecation-notice template (in-app banner + README block)",
        "Sunset checklist (who to notify, in what order, by when)",
      ],
      suggestedLocation:
        "ForumViriumHelsinki/.github → .github/templates/deprecation-notice.md",
    },
  },
  killswitch: {
    title: "Feature-Flag Kill Switch",
    subtitle: "Sunset — Instant rollback via GOFF",
    body: "GoFeatureFlag enables instant disabling of features without a redeploy. For deprecation, a kill switch lets us turn a feature off quickly if the sunset reveals unexpected dependencies.",
    details: [
      "GOFF flag evaluated via OpenFeature SDK",
      "Per-user or percentage rollout/rollback",
      "No redeploy needed to flip the flag",
      "Covered by the feature-flags rule in .claude/rules/",
    ],
  },
  usercomms: {
    title: "User Comms",
    subtitle: "Sunset — Notify affected teams and users",
    body: "Dependent teams, external API consumers, and end users need advance notice when a service will be decommissioned. The channel (email, Podio, Slack, on-site banner) depends on the audience — we don't have a standard playbook.",
    details: [
      "Internal teams: Podio + Slack",
      "External API users: email + deprecation headers",
      "End users: in-app banner + documentation update",
    ],
    docGap: {
      missing: [
        "User-comms template per audience (internal / API / end-user)",
        "Notification cadence (T-90d / T-30d / T-7d / sunset day)",
      ],
      suggestedLocation:
        "ForumViriumHelsinki/.github → .github/templates/user-comms.md",
    },
  },

  /* ─────────────── Sunset: Decommission ─────────────── */
  argocdremoval: {
    title: "ArgoCD Removal",
    subtitle: "Sunset — Delete the Application manifest",
    body: "Removing the ArgoCD Application manifest from the infrastructure repo causes ArgoCD to drain and delete the cluster resources. This is a deliberate, reviewable step — not automatic.",
    details: [
      { text: "PR in infrastructure repo removes the Application + AppProject entry", gate: true },
      "Cluster resources are deleted by ArgoCD on next sync",
      "Any CRDs, PVCs, or namespaces created outside Helm must be cleaned up manually",
      "Recent runs: IDEA-Helsinki and TFDS (infrastructure #2856), Moodle (August 2026)",
    ],
  },
  gcpdeprovision: {
    title: "GCP Deprovision",
    subtitle: "Sunset — Tear down cloud resources",
    body: "Decommissioning cleans up CloudSQL instances, buckets, DNS records, service accounts, and Secret Manager entries via Terraform. Infra repo issue template 07 captures the request.",
    details: [
      "Issue template 07-decommission-application triggers the work",
      "Terraform destroy for resources created via Terraform",
      "Manual cleanup for anything created outside IaC (ad-hoc buckets, test resources)",
      "Final snapshot of data before destruction",
    ],
  },
  repoarchive: {
    title: "Repo Archive",
    subtitle: "Sunset — Archive the GitHub repo",
    body: "Once deprovisioned, the GitHub repo is archived (read-only). Archiving preserves history and makes the status obvious, without leaving a maintained-looking repo in the org.",
    details: [
      "Archive via GitHub UI or gh CLI",
      "README should gain a prominent archived notice with link to replacement",
      "Secrets and webhooks should be removed before archiving",
    ],
  },

  /* AI Agent Layer */
  claudemention: {
    title: "@claude on Issues & PRs",
    subtitle: "AI Agent Layer — Interactive coding",
    body: "Mention @claude on any GitHub issue or PR comment and it starts working autonomously. It reads the context, writes code, commits partial progress, and asks for feedback. Each invocation gets up to 50 turns by default.",
    details: [
      "Works on issues (implement feature) and PRs (address feedback)",
      "Commits partial progress mid-task for visibility",
      'If it exhausts turns, posts a "continue" prompt for follow-up',
      "Has write access to contents, PRs, and issues",
      "Configurable runner and max_turns per repo",
    ],
  },
  claudereviewdetail: {
    title: "Automated PR Review",
    subtitle: "AI Agent Layer — Every PR reviewed",
    body: "A reusable workflow that automatically reviews every PR when opened or updated. It checks the diff against project rules and leaves review comments. Cancel-in-progress means rapid pushes don't stack up reviews.",
    details: [
      "Triggers: opened, synchronize, reopened",
      "Skips release-please PRs and bot authors by default; allowed_bots admits named bots",
      "Configurable: skip_release_please, skip_bots, allowed_bots, review_prompt",
      "Concurrent with cancel-in-progress for fast feedback",
    ],
  },
  autofixdetail: {
    title: "Auto-Fix Workflow",
    subtitle: "AI Agent Layer — Self-healing CI",
    body: "Analyzes failed workflow runs, determines if the issue is auto-fixable, applies the fix and pushes, or opens a GitHub issue with detailed analysis for issues that need human decision-making.",
    details: [
      "Auto-fixable: linting, type errors, formatting, import ordering",
      "Not auto-fixable: infra issues, permission errors, design decisions",
      "Flood guard: configurable max open auto-fix PRs (default 2)",
      "Dedup: skips if recent fix(auto): commit exists",
      "Commits with fix(auto): prefix for traceability",
    ],
  },
  rulesync: {
    title: "AI Rules Sync",
    subtitle: "AI Agent Layer — One source of truth",
    body: "Canonical coding rules live in .rulesync/rules/ in the .github repo. reusable-sync-ai-rules runs rulesync in each app repo to generate tool-specific rules, Claude Code (.claude/rules/) by default, and opens a PR if anything changed.",
    details: [
      "Source: ForumViriumHelsinki/.github/.rulesync/rules/",
      "Targets: Claude Code by default; Antigravity, GitHub Copilot and Cursor via the targets input",
      "A weekly report lists repos whose rule copies match, drift or are absent",
      "just workspace-rules copies the rules into a multi-repo workspace root",
      "Keeps all AI tools aligned on the same standards",
      "Auto-creates PR when rules change",
    ],
  },

  /* git-repo-agent */
  gitrepoagent: {
    title: "git-repo-agent",
    subtitle: "Async Quality Maintenance — Claude Agent SDK",
    body: "A custom CLI tool built on the Claude Agent SDK that maintains repository health autonomously. It runs outside the normal development cycle — onboarding new repos with standards, auditing existing ones, and diagnosing pipeline failures.",
    details: [
      "Onboard mode: analyze tech stack → init blueprint → configure standards → generate docs → create PR",
      "Maintain mode: score health 0–100 across docs, tests, security, quality, CI → auto-fix safe issues",
      "Diagnose mode: correlate errors from kubectl, ArgoCD, GitHub Actions, Sentry, Chrome DevTools",
      "Health mode: quick local scoring without API calls",
      "7 subagents: blueprint, configure, quality, security, docs, test-runner, diagnose",
      "Safety hooks block: force push to protected branches, .env modification, unsafe rm -rf",
      "Built with Python + Typer + Rich, installable via uv tool install",
    ],
  },

  /* Infrastructure Layer */
  terraform: {
    title: "Terraform Cloud",
    subtitle: "Infrastructure Layer — IaC",
    body: "Terraform Cloud workspaces manage all infrastructure as code. Changes follow plan → review → apply with full audit trail. A green GitHub status means the plan passed, not that apply ran.",
    details: [
      "infrastructure-github: repos, teams, secrets, GHCR auth",
      "infrastructure-gcp: Cloud SQL, Secrets, DNS, Workload Identity",
      "infrastructure-sentry: Sentry projects per application",
      "infrastructure-onelogin: SSO configuration",
      "infrastructure-twingate: Zero Trust network access",
      "infrastructure-gcp-identities: identity project for per-project workspaces (ADR-0050)",
      "infrastructure-gcp-<project>: one per dedicated GCP project, e.g. ALEX",
    ],
  },
  renovate: {
    title: "Renovate Bot",
    subtitle: "Infrastructure Layer — Dependency automation",
    body: "One self-hosted Renovate in the infrastructure repo autodiscovers every org repository and is the org's only update bot (ADR-0036, ADR-0043). App repos need no update workflow or config of their own.",
    details: [
      "Dependabot is disabled org-wide; it only raises security alerts",
      "Carve-outs keep it off files release-please and Image Updater own",
      "Lockfile maintenance for uv and other lockfiles",
      "Tracks pinned Claude model IDs in workflow defaults",
      "Updates Helm chart versions in ArgoCD manifests",
      "Pins GitHub Actions to SHA for security",
      "Terraform providers are bumped by hand with ~> constraints",
    ],
  },
  reusableworkflows: {
    title: "Reusable Workflows",
    subtitle: "Infrastructure Layer — Centralized CI",
    body: "The .github org repo provides the reusable workflows every app repo calls. Callers pass minimal config. One update improves every repository at once; callers pinned by SHA opt in to it.",
    details: [
      "Release: release-please, container-build, container-release, image-updater auto-merge",
      "Claude: @-mention handler, PR review, auto-fix, rules sync",
      "Security: secrets scan, dependency audit, OWASP analysis",
      "Quality: code smells, async patterns, TypeScript strictness",
      "Accessibility: ARIA validation, WCAG compliance",
      "Maintenance: conflict resolution, conventional commit enforcement, issue labels, AI rules sync",
      "Build: bun CI for TypeScript repos, npm publishing via OIDC trusted publishing",
      "Secrets: gitleaks for public repos",
    ],
  },
};
