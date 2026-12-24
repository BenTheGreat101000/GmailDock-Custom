#requires -Version 5.1
[CmdletBinding()]
param(
    [ValidatePattern('^[A-Za-z0-9-]+$')]
    [string]$GitHubOwner = 'BenTheGreat101000',

    [ValidatePattern('^[A-Za-z0-9._-]+$')]
    [string]$RepositoryName = 'GmailDock-Custom',

    [ValidateSet('public','private')]
    [string]$Visibility = 'public'
)

$ErrorActionPreference = 'Stop'
$ProgressPreference = 'SilentlyContinue'
$Root = Split-Path -Parent $PSScriptRoot
$FullName = "$GitHubOwner/$RepositoryName"
$Description = 'Independent community-maintained Gmail desktop wrapper built with Rust and Tauri.'

function Resolve-GitExecutable {
    $command = Get-Command git.exe -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }

    # GitHub Desktop bundles Git even when git.exe is not on PATH.
    $desktopRoot = Join-Path $env:LOCALAPPDATA 'GitHubDesktop'
    if (Test-Path -LiteralPath $desktopRoot) {
        $candidates = Get-ChildItem -LiteralPath $desktopRoot -Directory -Filter 'app-*' -ErrorAction SilentlyContinue |
            Sort-Object Name -Descending
        foreach ($candidate in $candidates) {
            $path = Join-Path $candidate.FullName 'resources\app\git\cmd\git.exe'
            if (Test-Path -LiteralPath $path) { return $path }
        }
    }

    throw 'Git was not found. Install GitHub Desktop or Git for Windows, then rerun.'
}

function Resolve-GitHubCli {
    $command = Get-Command gh.exe -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }

    $winget = Get-Command winget.exe -ErrorAction SilentlyContinue
    if ($winget) {
        Write-Host 'Installing GitHub CLI using Windows Package Manager...'
        & $winget.Source install --id GitHub.cli --exact --silent --accept-package-agreements --accept-source-agreements
        if ($LASTEXITCODE -ne 0) {
            throw 'GitHub CLI installation failed. Install GitHub CLI, then rerun this script.'
        }
    }

    $possible = @(
        (Join-Path $env:ProgramFiles 'GitHub CLI\gh.exe'),
        (Join-Path $env:LOCALAPPDATA 'Programs\GitHub CLI\gh.exe')
    )
    foreach ($path in $possible) {
        if (Test-Path -LiteralPath $path) { return $path }
    }

    $command = Get-Command gh.exe -ErrorAction SilentlyContinue
    if ($command) { return $command.Source }

    throw 'GitHub CLI was not found after installation. Restart PowerShell and rerun this script.'
}

function Invoke-Git {
    param([string[]]$GitArgs)
    & $script:Git -C $script:Root @GitArgs
    if ($LASTEXITCODE -ne 0) {
        throw "Git command failed: git $($GitArgs -join ' ') (exit $LASTEXITCODE)"
    }
}

function Invoke-Gh {
    param([string[]]$GhArgs)
    & $script:Gh @GhArgs
    if ($LASTEXITCODE -ne 0) {
        throw "GitHub CLI command failed: gh $($GhArgs -join ' ') (exit $LASTEXITCODE)"
    }
}

if (!(Test-Path -LiteralPath (Join-Path $Root 'package.json'))) {
    throw 'Run this script from the extracted GmailDock-Custom project.'
}

$script:Root = $Root
$script:Git = Resolve-GitExecutable
$script:Gh = Resolve-GitHubCli

function Invoke-GhCapture {
    param([string[]]$GhArgs)

    $info = New-Object System.Diagnostics.ProcessStartInfo
    $info.FileName = $script:Gh
    $info.WorkingDirectory = $script:Root
    $info.UseShellExecute = $false
    $info.CreateNoWindow = $true
    $info.RedirectStandardOutput = $true
    $info.RedirectStandardError = $true

    $quoted = foreach ($arg in $GhArgs) {
        '"' + ([string]$arg).Replace('"', '\"') + '"'
    }

    $info.Arguments = $quoted -join ' '

    $process = New-Object System.Diagnostics.Process
    $process.StartInfo = $info

    try {
        if (!$process.Start()) {
            throw 'Could not start GitHub CLI repository inspection.'
        }

        $outTask = $process.StandardOutput.ReadToEndAsync()
        $errTask = $process.StandardError.ReadToEndAsync()
        $process.WaitForExit()

        return [pscustomobject]@{
            ExitCode = $process.ExitCode
            StdOut = $outTask.Result
            StdErr = $errTask.Result
        }
    }
    finally {
        $process.Dispose()
    }
}

# Initialize project identity using the template-derived initializer.
$initializer = Join-Path $Root 'scripts\Initialize-Project.ps1'
& $initializer -ProjectName 'GmailDock Custom' -Description $Description `
    -GitHubOwner $GitHubOwner -RepositoryName $RepositoryName
# The PowerShell initializer propagates terminating errors; LASTEXITCODE only applies to native processes.

if (!(Get-Command npm.cmd -ErrorAction SilentlyContinue)) {
    throw 'npm.cmd was not found. Install Node.js and rerun.'
}
if (!(Get-Command cargo.exe -ErrorAction SilentlyContinue)) {
    throw 'cargo.exe was not found. Install Rust stable and rerun.'
}

Write-Host "`nInstalling exact npm dependencies..."
& npm.cmd ci --no-audit --no-fund
if ($LASTEXITCODE -ne 0) { throw 'npm ci failed; nothing has been published.' }

Write-Host "`nRunning project checks..."
& npm.cmd run check
if ($LASTEXITCODE -ne 0) { throw 'npm run check failed; nothing has been published.' }

Write-Host "`nChecking Rust formatting..."
& cargo.exe fmt --manifest-path (Join-Path $Root 'src-tauri\Cargo.toml') -- --check
if ($LASTEXITCODE -ne 0) { throw 'cargo fmt failed; nothing has been published.' }

Write-Host "`nChecking Rust compilation..."
& cargo.exe check --locked --manifest-path (Join-Path $Root 'src-tauri\Cargo.toml')
if ($LASTEXITCODE -ne 0) { throw 'cargo check failed; nothing has been published.' }

# Refuse to publish obvious local secret/key files.
$excludedParts = @('.git','node_modules','target','dist','build','coverage')
$unsafeFiles = @(Get-ChildItem -LiteralPath $Root -File -Recurse -Force | Where-Object {
    $relative = $_.FullName.Substring($Root.Length).TrimStart('\')
    $parts = $relative -split '\\'
    $excluded = $false
    foreach ($part in $parts) {
        if ($excludedParts -contains $part) { $excluded = $true; break }
    }

    !$excluded -and (
        ($_.Name -match '^\.env($|\.)' -and $_.Name -ne '.env.example') -or
        $_.Extension -in @('.key','.pem','.pfx','.p12','.p7b') -or
        $_.Name -match '^(id_rsa|id_ed25519)' -or
        $_.Name -match '(credentials|private[-_]?key|access[-_]?token)'
    )
})
if ($unsafeFiles.Count -gt 0) {
    $names = ($unsafeFiles | ForEach-Object { $_.FullName.Substring($Root.Length).TrimStart('\') }) -join ', '
    throw "Potential secret files detected; remove or safely exclude them before publishing: $names"
}

# Authenticate to GitHub if necessary.
& $script:Gh auth status --hostname github.com *> $null
if ($LASTEXITCODE -ne 0) {
    Write-Host "`nSign in to GitHub in the browser..."
    & $script:Gh auth login --hostname github.com --git-protocol https --web
    if ($LASTEXITCODE -ne 0) { throw 'GitHub authentication was not completed.' }
}

$login = (& $script:Gh api user --jq '.login').Trim()
if ($LASTEXITCODE -ne 0 -or !$login) { throw 'Could not read the authenticated GitHub account.' }
if ($login -ine $GitHubOwner) {
    throw "Authenticated GitHub account is '$login', but the requested owner is '$GitHubOwner'. Sign in to the correct account or rerun with the correct owner."
}

$userId = (& $script:Gh api user --jq '.id').Trim()
if ($LASTEXITCODE -ne 0 -or !$userId) { throw 'Could not read the GitHub account ID.' }

# Ensure the target repository exists with the requested visibility.
# Use ProcessStartInfo because an expected GraphQL 404 must not terminate
# Windows PowerShell 5.1 through its native stderr handling.
$repoProbe = Invoke-GhCapture -GhArgs @(
    'repo', 'view', $FullName, '--json', 'name,visibility'
)

if ($repoProbe.ExitCode -ne 0) {
    $probeText = "$($repoProbe.StdOut)`n$($repoProbe.StdErr)"

    if ($probeText -notmatch '(?i)Could not resolve to a Repository with the name') {
        throw "Could not safely determine whether $FullName exists. $probeText"
    }

    Write-Host "`nCreating $Visibility repository $FullName..."
    Invoke-Gh -GhArgs @(
        'repo', 'create', $FullName,
        "--$Visibility",
        '--description', $Description
    )

    $repoProbe = Invoke-GhCapture -GhArgs @(
        'repo', 'view', $FullName, '--json', 'name,visibility'
    )

    if ($repoProbe.ExitCode -ne 0) {
        throw "Repository creation was not verified. $($repoProbe.StdErr)"
    }
}

$repoInfo = $repoProbe.StdOut | ConvertFrom-Json
$existingVisibility = [string]$repoInfo.visibility

if ($existingVisibility -ne 'PUBLIC') {
    throw "The existing repository $FullName is $existingVisibility, not public; refusing to change its visibility automatically."
}

Write-Host "`nPublic repository verified: $FullName"
# Generate a fork-specific updater key pair outside the repository.
$keyDirectory = Join-Path $HOME '.tauri'
$keyPath = Join-Path $keyDirectory "$RepositoryName.key"
$publicKeyPath = "$keyPath.pub"
New-Item -ItemType Directory -Path $keyDirectory -Force | Out-Null

if ((Test-Path -LiteralPath $keyPath) -xor (Test-Path -LiteralPath $publicKeyPath)) {
    throw "Only one updater key file exists at $keyPath; restore the matching pair before continuing."
}
if (!(Test-Path -LiteralPath $keyPath)) {
    Write-Host "`nGenerating a new private updater key locally..."
    & npx.cmd tauri signer generate --ci --write-keys $keyPath
    if ($LASTEXITCODE -ne 0) { throw 'Tauri updater key generation failed.' }
}
if (!(Test-Path -LiteralPath $keyPath) -or !(Test-Path -LiteralPath $publicKeyPath)) {
    throw 'Tauri did not create both the private and public updater key files.'
}

$publicKey = [IO.File]::ReadAllText($publicKeyPath).Trim()
$privateKey = [IO.File]::ReadAllText($keyPath).Trim()
if (!$publicKey -or !$privateKey) { throw 'The generated updater key pair is empty.' }

# Configure only the public key and repository endpoint in source.
$configPath = Join-Path $Root 'src-tauri\tauri.conf.json'
$config = [IO.File]::ReadAllText($configPath) | ConvertFrom-Json
$config.plugins.updater.pubkey = $publicKey
$config.plugins.updater.endpoints = @(
    "https://github.com/$FullName/releases/latest/download/latest.json"
)
$configJson = $config | ConvertTo-Json -Depth 100
[IO.File]::WriteAllText(
    $configPath,
    ($configJson + [Environment]::NewLine),
    ([System.Text.UTF8Encoding]::new($false))
)

# Store private key as an Actions secret without printing it.
Write-Host 'Saving updater private key as a GitHub Actions repository secret...'
$privateKey | & $script:Gh secret set TAURI_SIGNING_PRIVATE_KEY --repo $FullName
if ($LASTEXITCODE -ne 0) {
    throw "Could not save TAURI_SIGNING_PRIVATE_KEY; the key remains local at $keyPath. Do not share it."
}

# Initialize Git locally; GitHub Desktop's bundled Git is supported.
$gitDir = Join-Path $Root '.git'
if (!(Test-Path -LiteralPath $gitDir)) {
    Write-Host "`nInitializing Git on main..."
    Invoke-Git -GitArgs @('init','--initial-branch=main')
}
else {
    $currentBranch = (& $script:Git -C $Root branch --show-current).Trim()
    if ($LASTEXITCODE -eq 0 -and $currentBranch -and $currentBranch -ne 'main') {
        Invoke-Git -GitArgs @('branch','-M','main')
    }
}
Invoke-Git -GitArgs @('config','user.name',$login)
Invoke-Git -GitArgs @('config','user.email',"$userId+$login@users.noreply.github.com")

$origin = & $script:Git -C $Root remote get-url origin 2>$null
$originExit = $LASTEXITCODE
$targetHttps = "https://github.com/$FullName.git"
if ($originExit -eq 0 -and $origin) {
    if ($origin.Trim() -notmatch [regex]::Escape($FullName)) {
        throw "The existing origin points to '$($origin.Trim())', not '$targetHttps'; refusing to overwrite it."
    }
}
else {
    Invoke-Git -GitArgs @('remote','add','origin',$targetHttps)
}

# Refuse to overwrite a non-empty remote repository.
$remoteRefs = & $script:Git -C $Root ls-remote --heads origin
if ($LASTEXITCODE -ne 0) { throw 'Could not inspect the remote repository.' }
if ($remoteRefs) {
    $localHead = & $script:Git -C $Root rev-parse --verify HEAD 2>$null
    if ($LASTEXITCODE -ne 0) {
        throw 'The GitHub repository already has commits; this script will not overwrite them.'
    }
}

Invoke-Git -GitArgs @('add','-A')
$status = & $script:Git -C $Root status --porcelain
if ($LASTEXITCODE -ne 0) { throw 'Could not inspect Git status.' }
$head = & $script:Git -C $Root rev-parse --verify HEAD 2>$null
$hasHead = ($LASTEXITCODE -eq 0)

if ($status) {
    $message = if ($hasHead) { 'Configure GmailDock Custom for public releases' } else { 'Initial public GmailDock Custom source' }
    Invoke-Git -GitArgs @('commit','-m',$message)
}
elseif (!$hasHead) {
    throw 'No files are available to commit.'
}

Write-Host "`nPushing source to GitHub..."
Invoke-Git -GitArgs @('push','-u','origin','main')

# Create the first release tag from the app's consistent version metadata.
$package = Get-Content -LiteralPath (Join-Path $Root 'package.json') -Raw | ConvertFrom-Json
$tauri = Get-Content -LiteralPath $configPath -Raw | ConvertFrom-Json
if ($package.version -ne $tauri.version) {
    throw "Version mismatch: package.json is $($package.version), Tauri is $($tauri.version)."
}
$version = [string]$package.version
$tag = "v$version"
$notesPath = Join-Path $Root ".github\release-notes\$tag.md"
if (!(Test-Path -LiteralPath $notesPath)) {
    throw "Release notes are missing: $notesPath"
}

$existingTag = & $script:Git -C $Root ls-remote --tags origin "refs/tags/$tag"
if ($LASTEXITCODE -ne 0) { throw 'Could not check remote release tags.' }
if (!$existingTag) {
    $localTag = & $script:Git -C $Root tag --list $tag
    if (!$localTag) {
        Invoke-Git -GitArgs @('tag','-a',$tag,'-m',"GmailDock Custom $tag")
    }
    Write-Host "`nPushing $tag to trigger the cross-platform release workflow..."
    Invoke-Git -GitArgs @('push','origin',"refs/tags/$tag")
}
else {
    Write-Host "Release tag $tag already exists on GitHub."
}

Write-Host "`nPUBLIC REPOSITORY CREATED AND SOURCE PUSHED" -ForegroundColor Green
Write-Host "Repository: https://github.com/$FullName"
Write-Host "Releases:   https://github.com/$FullName/releases"
Write-Host "Actions:    https://github.com/$FullName/actions"
Write-Host "Private updater key saved locally at: $keyPath"
Write-Host 'The private key is also stored as a GitHub Actions secret and is not in the repository.'
Write-Host 'GitHub Actions will build and publish the tagged release after all CI jobs pass.'
