@echo off
setlocal
set "PAGE=%~dp0web\index.html"
if not exist "%PAGE%" goto missing
set "BROWSER=%ProgramFiles(x86)%\Microsoft\Edge\Application\msedge.exe"
if not exist "%BROWSER%" set "BROWSER=%ProgramFiles%\Google\Chrome\Application\chrome.exe"
if /i "%~1"=="--check" (
  if not exist "%BROWSER%" exit /b 1
  echo Ready: "%BROWSER%" "file:///%PAGE:\=/%"
  exit /b 0
)
if not exist "%BROWSER%" (
  start "" "%PAGE%"
  exit /b
)
start "" "%BROWSER%" --app="file:///%PAGE:\=/%" --window-size=430,850
exit /b
:missing
echo Cannot find web\index.html. Please keep this launcher in the Daybook folder.
pause
exit /b 1
