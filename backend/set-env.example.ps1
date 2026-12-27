
# MarketHub Local Configuration

$env:DB_URL = "jdbc:mysql://localhost:3306/markethub"
$env:DB_USERNAME = "root"
$env:DB_PASSWORD = "CHANGE_TO_YOUR_DB_PASSWORD"

$env:JWT_SECRET = "REPLACE_WITH_YOUR_OWN_RANDOM_SECRET_OF_AT_LEAST_32_CHARACTERS"
$env:JWT_MINUTES = "60"

$env:ADMIN_EMAIL = "admin@markethub.local"
$env:ADMIN_PASSWORD = "CHANGE_TO_YOUR_ADMIN_PASSWORD"

$env:PORT = "8080"

Write-Host "MarketHub environment loaded successfully." -ForegroundColor Green

