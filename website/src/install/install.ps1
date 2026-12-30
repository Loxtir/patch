# Installs Patch on Windows, or updates it:
#
#   irm https://patch.smr.gg/install.ps1 | iex
#
# Everything goes in your own folders, so it needs no administrator. To remove Patch:
#
#   & ([scriptblock]::Create((irm https://patch.smr.gg/install.ps1))) -Uninstall
param([switch]$Update, [switch]$Uninstall)

& {
  param($Update, $Uninstall)
  $ErrorActionPreference = 'Stop'
  $ProgressPreference = 'SilentlyContinue' # the progress bar makes Windows PowerShell's downloads many times slower
  $site = 'https://patch.smr.gg'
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
    $version = "$(Invoke-RestMethod "$site/releases/version.txt" -UseBasicParsing)".Trim()
    Say "Getting Patch $version..."
    Invoke-WebRequest "$site/releases/$file" -OutFile "$tmp\$file" -UseBasicParsing
    Invoke-WebRequest "$site/releases/SHA256SUMS" -OutFile "$tmp\sums" -UseBasicParsing
    $want = (Get-Content "$tmp\sums" | Where-Object { $_ -match "\s$([regex]::Escape($file))$" }) -replace '\s.*$', ''
    if (-not $want -or (Get-FileHash "$tmp\$file" -Algorithm SHA256).Hash -ne $want) { throw 'The download is damaged. Try again.' }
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
} $Update $Uninstall
