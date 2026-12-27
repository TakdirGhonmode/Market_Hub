# Run from the project folder:  powershell -ExecutionPolicy Bypass -File .\verify.ps1
# Needs set-env.ps1 and the databases from setup.sql. Output is also saved to verify.log.
if (-not (Test-Path .\set-env.ps1)) { Write-Host "Create set-env.ps1 from set-env.example.ps1 first"; exit 1 }
. .\set-env.ps1
"MarketHub verification $(Get-Date)" | Set-Content verify.log
function Step($name, [string[]]$mvnArgs) {
    "===== $name =====" | Tee-Object -FilePath verify.log -Append
    & mvn -B @mvnArgs 2>&1 | ForEach-Object { "$_" } | Tee-Object -FilePath verify.log -Append
    if ($LASTEXITCODE -ne 0) { Write-Host "FAILED at: $name. Share verify.log" -ForegroundColor Red; exit 1 }
}
& java -version 2>&1 | ForEach-Object { "$_" } | Tee-Object -FilePath verify.log -Append
Step "Dependencies" @("dependency:resolve")
Step "Compile" @("clean", "compile")
Step "Unit tests" @("test")
Step "Integration tests (MySQL)" @("test", "-Dtest=MarketHubFlowIT")
Write-Host "All steps passed. Now run: mvn spring-boot:run" -ForegroundColor Green
