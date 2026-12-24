# Repository scripts

| Script | Purpose |
| --- | --- |
| `Initialize-Project.ps1` | Sets the GitHub owner/repository identity in project metadata and updater configuration. |
| `Publish-To-GitHub.ps1` | Checks the project, creates the GitHub repository, configures updater signing, pushes source, and tags the current release. |
| Other `.mjs` scripts | Project checks, release metadata, asset preparation, and updater validation. |

Run `Publish-To-GitHub.ps1` from an extracted project directory in Windows PowerShell 5.1 or newer.
It uses GitHub CLI for repository creation and GitHub Desktop's bundled Git when `git.exe`
is not on PATH. It never writes the updater private key into the repository.
