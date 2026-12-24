#requires -Version 5.1
[CmdletBinding(SupportsShouldProcess = $true)]
param(
    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$ProjectName,

    [Parameter(Mandatory = $true)]
    [ValidateNotNullOrEmpty()]
    [string]$Description,

    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[A-Za-z0-9-]+$')]
    [string]$GitHubOwner,

    [Parameter(Mandatory = $true)]
    [ValidatePattern('^[A-Za-z0-9._-]+$')]
    [string]$RepositoryName
)

$ErrorActionPreference = 'Stop'
$root = Split-Path -Parent $PSScriptRoot
$oldFullName = 'BenTheGreat101000/GmailDock-Custom'
$newFullName = "$GitHubOwner/$RepositoryName"
$newUrl = "https://github.com/$newFullName"

$targets = @(
    'README.md',
    'CONTRIBUTING.md',
    'SECURITY.md',
    'docs/updater-setup.md',
    'scripts/release.mjs',
    'src-tauri/tauri.conf.json'
)

foreach ($relative in $targets) {
    $path = Join-Path $root $relative
    if (-not (Test-Path -LiteralPath $path -PathType Leaf)) {
        throw "Required project file is missing: $relative"
    }

    $content = [IO.File]::ReadAllText($path)
    $updated = $content.Replace($oldFullName, $newFullName)

    if ($PSCmdlet.ShouldProcess($relative, 'Initialize repository identity')) {
        if ($updated -ne $content) {
            [IO.File]::WriteAllText(
                $path,
                $updated,
                ([System.Text.UTF8Encoding]::new($false))
            )
            Write-Host "Updated $relative"
        }
        else {
            Write-Host "Already configured: $relative"
        }
    }
}

$issueConfig = Join-Path $root '.github\ISSUE_TEMPLATE\config.yml'
$issueContent = @"
blank_issues_enabled: false
contact_links:
  - name: Documentation and downloads
    url: $newUrl`#readme
    about: Read the project documentation and Releases page.
  - name: Security reporting
    url: $newUrl/security/advisories/new
    about: Report security issues privately.
"@

if ($PSCmdlet.ShouldProcess('.github/ISSUE_TEMPLATE/config.yml', 'Initialize issue links')) {
    [IO.File]::WriteAllText(
        $issueConfig,
        $issueContent,
        ([System.Text.UTF8Encoding]::new($false))
    )
}

$metadataPath = Join-Path $root 'docs\repository-metadata.json'
$metadata = [ordered]@{
    name = $ProjectName
    description = $Description
    repository = $newUrl
    upstream = 'https://github.com/nooblk-98/gmaildock'
    upstreamAuthor = 'Lahiru S. Liyanage'
    license = 'MIT'
}
$metadataJson = $metadata | ConvertTo-Json -Depth 5

if ($PSCmdlet.ShouldProcess('docs/repository-metadata.json', 'Write repository metadata')) {
    [IO.File]::WriteAllText(
        $metadataPath,
        ($metadataJson + [Environment]::NewLine),
        ([System.Text.UTF8Encoding]::new($false))
    )
}

Write-Host 'GmailDock repository metadata initialized.' -ForegroundColor Green
Write-Host 'The upstream repository and original MIT copyright notice remain credited.'
