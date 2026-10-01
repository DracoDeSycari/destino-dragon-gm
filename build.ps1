# Build de release APK para destino-dragon-gm.
# Uso:  .\build.ps1               -> typecheck + prebuild + gradle + copia a dist + verificacion
#       .\build.ps1 -SkipTypecheck
# Si es una version nueva: subir "expo.version" y "expo.android.versionCode" en app.json ANTES de correr.
param([switch]$SkipTypecheck)
$ErrorActionPreference = 'Stop'
Set-Location $PSScriptRoot

$cfg = Get-Content app.json -Raw | ConvertFrom-Json
$version = $cfg.expo.version
Write-Host "== destino-dragon-gm v$version =="

if (-not $SkipTypecheck) {
  npx tsc --noEmit
  if ($LASTEXITCODE -ne 0) { throw "Typecheck fallo" }
}

npx expo prebuild --platform android --no-install
if ($LASTEXITCODE -ne 0) { throw "Prebuild fallo" }

Push-Location android
try {
  .\gradlew.bat assembleRelease --console=plain
  if ($LASTEXITCODE -ne 0) { throw "Gradle fallo" }
} finally { Pop-Location }

$apk = "android\app\build\outputs\apk\release\app-release.apk"
if (-not (Test-Path $apk)) { throw "No se encontro el APK compilado" }

New-Item -ItemType Directory -Path dist -Force | Out-Null
$dest = "dist\destino-dragon-gm-v$version.apk"
Copy-Item $apk $dest -Force

$meta = Get-Content "android\app\build\outputs\apk\release\output-metadata.json" -Raw | ConvertFrom-Json
$apksigner = Get-ChildItem "$env:ANDROID_HOME\build-tools\*\apksigner.bat" | Sort-Object FullName -Descending | Select-Object -First 1 -ExpandProperty FullName
& $apksigner verify $dest
if ($LASTEXITCODE -ne 0) { throw "Firma invalida" }

Write-Host ("OK: {0} ({1} MB)" -f $dest, [Math]::Round((Get-Item $dest).Length/1mb,1))
Write-Host ("versionName {0} | versionCode {1}" -f $meta.elements[0].versionName, $meta.elements[0].versionCode)
