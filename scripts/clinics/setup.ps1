param([switch]$Demo)
$ErrorActionPreference = 'Stop'
$root = '.s8-local'
if ($Demo) { $root = '.s8-demo' }
$dir = "$root/supabase"
New-Item -ItemType Directory -Force "$dir/migrations" | Out-Null
Copy-Item scripts/clinics/config.toml "$dir/config.toml"
if ($Demo) {
  (Get-Content scripts/clinics/config.toml -Raw).Replace('rehab-clinics','rehab-demo').Replace('5832','5842').Replace('3109','3119').Replace('3108','3118') | Set-Content "$dir/config.toml" -Encoding ascii
}
Copy-Item supabase/migrations/*.sql "$dir/migrations"
Copy-Item scripts/clinics/20*.sql "$dir/migrations"
if (!(Test-Path "$root/.env")) {
  node -e "require('fs').writeFileSync('$root/.env','S8_SECRET=v1,whsec_'+require('crypto').randomBytes(32).toString('base64')+'\n',{flag:'wx'})"
}
$env:S8_SECRET = (Get-Content "$root/.env").Substring(10)
$cli = 'node_modules/.bin/supabase.cmd'
& $cli start --workdir $root > $null
if ($LASTEXITCODE) { throw 'Avvio Supabase locale fallito' }
& $cli migration up --local --workdir $root
if ($LASTEXITCODE) { throw 'Migrazione locale fallita' }
$keys = (& $cli status --workdir $root -o json | Out-String | ConvertFrom-Json)
$expected = if ($Demo) { 'http://127.0.0.1:58421' } else { 'http://127.0.0.1:58321' }
if ($keys.API_URL -ne $expected) { throw 'Istanza inattesa' }
$env:SUPABASE_URL = $keys.API_URL
$env:SUPABASE_PUBLISHABLE_KEY = $keys.PUBLISHABLE_KEY
$env:S8_SERVICE = $keys.SERVICE_ROLE_KEY
