# Installs Patch on Windows, or updates it:
#
#   irm https://patch.smr.gg/install.ps1 | iex
#
# Everything goes in your own folders, so it needs no administrator. To remove Patch:
#
#   & ([scriptblock]::Create((irm https://patch.smr.gg/install.ps1))) -Uninstall
param([switch]$Update, [switch]$Uninstall, [string]$Channel, [string]$Version)

& {
  param($Update, $Uninstall, $RequestedChannel, $ExpectedVersion)
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue' # the progress bar makes Windows PowerShell's downloads many times slower
  $site = 'https://patch.smr.gg'
  $channel = 'stable'
  if ($RequestedChannel) { $channel = $RequestedChannel }
  if ($channel -cnotmatch '^[a-z0-9]+(-[a-z0-9]+)*$') { throw "Invalid channel: $channel" }
  if ($ExpectedVersion -and $ExpectedVersion -cnotmatch '^[0-9]+\.[0-9]+\.[0-9]+(-[0-9A-Za-z.-]+)?$') { throw "Invalid version: $ExpectedVersion" }
  $dir = Join-Path $env:LOCALAPPDATA 'Programs\Patch'
  $link = Join-Path ([Environment]::GetFolderPath('Programs')) 'Patch.lnk'
  function Say($words) { if (-not $Update) { Write-Host $words } }

  if ($Uninstall) {
    Remove-Item $link -ErrorAction SilentlyContinue
    Remove-Item $dir -Recurse -Force -ErrorAction SilentlyContinue
    $path = [Environment]::GetEnvironmentVariable('Path', 'User')
    [Environment]::SetEnvironmentVariable('Path', (($path -split ';' | Where-Object { $_ -and $_ -ne $dir }) -join ';'), 'User')
    Say 'Patch is removed.'
    return
  }

  if (-not [Environment]::Is64BitOperatingSystem) { throw 'Patch needs 64-bit Windows.' }
  [Net.ServicePointManager]::SecurityProtocol = [Net.ServicePointManager]::SecurityProtocol -bor [Net.SecurityProtocolType]::Tls12
  $file = 'patch-windows-x64.zip'
  $tmp = Join-Path ([IO.Path]::GetTempPath()) ("patch-" + [guid]::NewGuid())
  New-Item -ItemType Directory $tmp | Out-Null
  try {
    $manifest = Invoke-RestMethod "$site/release/desktop/$channel.json" -UseBasicParsing
    $version = "$($manifest.version)".Trim()
    if ($ExpectedVersion -and $version -cne $ExpectedVersion) {
      throw "Manifest version changed ($version, expected $ExpectedVersion)."
    }
    $targetProp = if ($manifest -and $manifest.targets) { $manifest.targets.PSObject.Properties['windows-x64'] } else { $null }
    $target = if ($targetProp) { $targetProp.Value } else { $null }
    if (-not $version -or -not $target -or -not $target.url -or -not $target.sha256 -or $null -eq $target.size) {
      throw "No windows-x64 build in the $channel release."
    }
    $url = "$($target.url)"
    if (-not $url.StartsWith("$site/release/", [StringComparison]::Ordinal)) {
      throw 'Invalid download URL in manifest.'
    }
    Say "Getting Patch $version..."
    Invoke-WebRequest $url -OutFile "$tmp\$file" -UseBasicParsing
    if ((Get-Item "$tmp\$file").Length -ne [int64]$target.size) { throw 'The download is damaged. Try again.' }
    if (-not ((Get-FileHash "$tmp\$file" -Algorithm SHA256).Hash -ieq "$($target.sha256)")) { throw 'The download is damaged. Try again.' }
    Expand-Archive "$tmp\$file" "$tmp\new"
    & "$tmp\new\patch-gui.exe" --version | Out-Null
    if ($LASTEXITCODE -ne 0) { throw 'This build does not run here.' }

    New-Item -ItemType Directory $dir -Force | Out-Null
    $name = 'patch-gui.exe'
    $at = Join-Path $dir $name
    # Windows won't write over a program that is open, but it lets it be renamed.
    Get-ChildItem $dir -Filter "$name.old-*" | Remove-Item -Force -ErrorAction SilentlyContinue
    if (Test-Path $at) { Rename-Item $at "$name.old-$([guid]::NewGuid())" }
    Move-Item "$tmp\new\$name" $at
    Get-ChildItem $dir -Filter "$name.old-*" | Remove-Item -Force -ErrorAction SilentlyContinue
    $legacy = Join-Path $dir 'patch-tui.exe'
    if (Test-Path $legacy) { Rename-Item $legacy "patch-tui.exe.old-$([guid]::NewGuid())" -ErrorAction SilentlyContinue }
    Get-ChildItem $dir -Filter 'patch-tui.exe.old-*' | Remove-Item -Force -ErrorAction SilentlyContinue

    $shell = New-Object -ComObject WScript.Shell
    $s = $shell.CreateShortcut($link)
    $s.TargetPath = Join-Path $dir 'patch-gui.exe'
    $s.WorkingDirectory = $env:USERPROFILE
    $s.Save()
    $path = [Environment]::GetEnvironmentVariable('Path', 'User')
    if (($path -split ';') -notcontains $dir) { [Environment]::SetEnvironmentVariable('Path', (@($path, $dir) | Where-Object { $_ }) -join ';', 'User') }
    if (($env:Path -split ';') -notcontains $dir) { $env:Path += ";$dir" }

    Say "Patch $version is installed."
    Say '  Patch is in the Start menu'
    Say '  patch-gui opens the window'
    if (-not (Get-Command gh -ErrorAction SilentlyContinue)) {
      Say ''
      Say 'Patch signs in through the GitHub CLI. Get it with: winget install GitHub.cli'
      Say 'Then open a new terminal and run: gh auth login'
    }
  } finally {
    Remove-Item $tmp -Recurse -Force -ErrorAction SilentlyContinue
  }
} $Update $Uninstall $Channel $Version
