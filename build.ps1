param([string]$Sdk=(Join-Path $env:LOCALAPPDATA 'DaybookBuild'),[string]$Output='release')
$ErrorActionPreference='Stop'
Set-Location $PSScriptRoot
$bt=Join-Path $Sdk 'android-15'
$jar=Join-Path $Sdk 'android-35/android.jar'
if (!(Test-Path $jar)) { $jar=Join-Path $Sdk 'platforms/android-35/android.jar' }
if (!(Test-Path "$bt/aapt2.exe")) { $bt=Join-Path $Sdk 'build-tools/35.0.0' }
if (!(Test-Path $jar) -or !(Test-Path "$bt/aapt2.exe")){throw 'Android platform 35 and build tools 35 required'}
$tmp=Join-Path $env:TEMP ('daybook-build-'+[Guid]::NewGuid().ToString('N'))
$classes=Join-Path $tmp 'classes'
$dex=Join-Path $tmp 'dex'
New-Item -ItemType Directory -Force $classes,$dex,$Output | Out-Null
function Invoke-DaybookTool([string]$Tool, [string[]]$Arguments){
 & $Tool @Arguments
 if ($LASTEXITCODE -ne 0) {throw "$Tool exited $LASTEXITCODE"}
}
Invoke-DaybookTool "$bt/aapt2.exe" @('compile','--dir','res','-o',"$tmp/resources.zip")
Invoke-DaybookTool "$bt/aapt2.exe" @('link','-o',"$tmp/raw.apk",'-I',$jar,'--manifest','AndroidManifest.xml',"$tmp/resources.zip")
# jar preserves forward slashes inside nested Android assets on Windows.
Copy-Item -LiteralPath 'web' -Destination "$tmp/assets" -Recurse
$src=@(Get-ChildItem 'src/*.java' | ForEach-Object {$_.FullName})
Invoke-DaybookTool 'javac.exe' (@('-encoding','UTF-8','-source','8','-target','8','-Xlint:-options','-bootclasspath',"$jar;$bt/core-lambda-stubs.jar",'-d',$classes)+$src)
$inputClasses=@(Get-ChildItem -Path $classes -Filter '*.class' -Recurse | ForEach-Object {$_.FullName})
Invoke-DaybookTool 'java.exe' (@('-Xmx384m','-cp',"$bt/lib/d8.jar",'com.android.tools.r8.D8','--min-api','26','--lib',$jar,'--output',$dex)+$inputClasses)
Invoke-DaybookTool 'jar.exe' @('uf',"$tmp/raw.apk",'-C',$dex,'classes.dex','-C',$tmp,'assets')
$entries=& jar.exe tf "$tmp/raw.apk"
if ($entries -notcontains 'assets/assets/motion0-1.jpg' -or ($entries -match '\\')) {throw 'Invalid asset paths'}
Invoke-DaybookTool "$bt/zipalign.exe" @('-f','-P','16','4',"$tmp/raw.apk","$tmp/aligned.apk")
$keys=Join-Path $env:LOCALAPPDATA 'DaybookSigning'
if (!(Test-Path $keys)){
 New-Item -ItemType Directory -Path $keys | Out-Null
 $bytes=New-Object byte[] 32
 [Security.Cryptography.RandomNumberGenerator]::Create().GetBytes($bytes)
 $secret=ConvertTo-SecureString ([Convert]::ToBase64String($bytes)) -AsPlainText -Force
 ConvertFrom-SecureString $secret | Set-Content -LiteralPath "$keys/password.dpapi" -Encoding ascii
 $env:DAYBOOK_KEY=[Net.NetworkCredential]::new('',$secret).Password
 try {
 Invoke-DaybookTool 'keytool.exe' @('-genkeypair','-keystore',"$keys/daybook.p12",'-storetype','PKCS12','-alias','daybook','-keyalg','RSA','-keysize','3072','-validity','11000','-storepass:env','DAYBOOK_KEY','-dname','CN=Daybook Personal')
 } finally {Remove-Item Env:DAYBOOK_KEY}
}
$apk=Join-Path $Output 'Daybook-0.10.1.apk'
$pass=Get-Content "$keys/password.dpapi" | ConvertTo-SecureString
$env:DAYBOOK_KEY=[Net.NetworkCredential]::new('',$pass).Password
try {
 Invoke-DaybookTool 'java.exe' @('-jar',"$bt/lib/apksigner.jar",'sign','--ks',"$keys/daybook.p12",'--ks-pass','env:DAYBOOK_KEY','--ks-key-alias','daybook','--v4-signing-enabled','false','--out',"$tmp/signed.apk","$tmp/aligned.apk")
} finally {Remove-Item Env:DAYBOOK_KEY}
Invoke-DaybookTool 'java.exe' @('-jar',"$bt/lib/apksigner.jar",'verify','--verbose','--print-certs',"$tmp/signed.apk")
Invoke-DaybookTool "$bt/zipalign.exe" @('-c','-P','16','4',"$tmp/signed.apk")
Copy-Item -LiteralPath "$tmp/signed.apk" -Destination $apk
(Get-FileHash $apk -Algorithm SHA256).Hash | Set-Content "$apk.sha256" -Encoding ascii
Get-Item $apk | Format-List FullName,Length
