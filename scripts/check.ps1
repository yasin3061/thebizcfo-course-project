# check.bat runs this. It prints one line for each thing the course needs, with a fix for what is
# missing. The ticks are written as character codes because Windows PowerShell misreads them in a file.
$ErrorActionPreference = 'Continue'
if ([Console]::IsOutputRedirected) { [Console]::OutputEncoding = New-Object System.Text.UTF8Encoding $false }
$tick = [char]0x2713
$cross = [char]0x2717
$port = if ($env:PORT) { $env:PORT } else { '3000' }
$url = "http://localhost:$port"
$script:missing = 0

function Show-Check([string]$Name, [bool]$Ok, [string]$Fix) {
  if ($Ok) {
    Write-Host "$tick $Name" -ForegroundColor Green
  } else {
    $script:missing++
    Write-Host "$cross $Name" -ForegroundColor Red
    Write-Host "    Fix: $Fix"
  }
}

# What a command prints, or nothing when this PC doesn't have it or it fails.
function Read-Command([string]$Command, [string[]]$Arguments) {
  if (-not (Get-Command $Command -CommandType Application, ExternalScript -ErrorAction SilentlyContinue)) { return '' }
  try {
    $output = & $Command @Arguments 2>$null
    if ($LASTEXITCODE -ne 0) { return '' }
    return ($output -join "`n").Trim()
  } catch {
    return ''
  }
}

function Get-Major([string]$Version) {
  if ($Version -match '^v?(\d+)\.') { return [int]$Matches[1] }
  return 0
}

# The skills are a Claude Code plugin.
function Test-SkillsPlugin {
  $json = Read-Command 'claude' @('plugin', 'list', '--json')
  if ($json) {
    try {
      $plugins = $json | ConvertFrom-Json
      if ($plugins | Where-Object { $_.id -like 'mattpocock-skills@*' -and $_.enabled }) { return $true }
    } catch { }
  }
  return $false
}

# A copy in the personal skills folder works just as well as the plugin, and installing the plugin
# next to it would show every skill twice.
function Test-CopiedSkills {
  $settings = if ($env:CLAUDE_CONFIG_DIR) { $env:CLAUDE_CONFIG_DIR } else { "$env:USERPROFILE\.claude" }
  return Test-Path "$settings\skills\setup-matt-pocock-skills\SKILL.md"
}

function Test-GitHub {
  if (Read-Command 'gh' @('auth', 'status', '--active', '--hostname', 'github.com')) { return $true }
  return Test-Path "$env:LOCALAPPDATA\GitHubDesktop\GitHubDesktop.exe"
}

# The app puts its name in every page, so another program on the same port doesn't count. The name is
# set in src/app/layout.tsx, and scripts/start-local.mjs looks for it too: change all three together.
function Test-App {
  try {
    $page = Invoke-WebRequest -Uri $url -UseBasicParsing -TimeoutSec 60
    return $page.Content.Contains('name="application-name" content="finance-tracker"')
  } catch {
    return $false
  }
}

Write-Host 'Checking this PC. It takes a few seconds.'
Write-Host ''

Show-Check 'Node.js 24' ((Get-Major (Read-Command 'node' @('--version'))) -ge 24) `
  'install Node.js 24 from https://nodejs.org, then open a new window.'
Show-Check 'pnpm' ((Get-Major (Read-Command 'pnpm' @('--version'))) -ge 9) `
  'run start.bat. It installs pnpm for you.'
Show-Check 'Git' ([bool](Read-Command 'git' @('--version'))) `
  'install Git from https://git-scm.com/download/win, then open a new window.'
Show-Check 'Claude Code (claude)' ([bool](Read-Command 'claude' @('--version'))) `
  'in PowerShell, run: irm https://claude.ai/install.ps1 | iex   Then open a new window.'
$hasPlugin = Test-SkillsPlugin
if (-not $hasPlugin -and (Test-CopiedSkills)) {
  Show-Check 'Matt Pocock skills (copied into your skills folder, not installed as the plugin)' $true
} else {
  Show-Check 'Matt Pocock skills plugin' $hasPlugin `
    'run: claude plugin install mattpocock-skills@claude-plugins-official'
}
Show-Check 'GitHub sign-in (GitHub Desktop or gh)' (Test-GitHub) `
  'install GitHub Desktop from https://desktop.github.com and sign in.'
Show-Check "The app at $url" (Test-App) `
  'run start.bat, wait for the app to open in the browser, then run check.bat again.'

Write-Host ''
if ($script:missing -eq 0) {
  Write-Host 'Everything is ready.'
  exit 0
}
Write-Host "Not ready yet: $($script:missing) to fix. Stuck? Send a screenshot of this window to the senior dev."
exit 1
