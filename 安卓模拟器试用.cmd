@echo off
setlocal
set "ANDROID_SDK_ROOT=%LOCALAPPDATA%\DaybookBuild"
set "ANDROID_HOME=%ANDROID_SDK_ROOT%"
set "ANDROID_AVD_HOME=%ANDROID_SDK_ROOT%\avd"
set "EMU=%ANDROID_SDK_ROOT%\emulator\emulator.exe"
set "ADB=%ANDROID_SDK_ROOT%\platform-tools\adb.exe"
set "APK=%~dp0release\Daybook-0.10.1.apk"
set "DEVICE=emulator-5586"
if not exist "%EMU%" goto error
if not exist "%ADB%" goto error
if not exist "%APK%" goto error
"%EMU%" -list-avds | findstr /x "DB35" >nul || goto error
if /i "%~1"=="--check" exit /b 0
"%ADB%" start-server || goto error
"%ADB%" devices | findstr /b "%DEVICE%" >nul && goto wait
echo Starting the Daybook Android emulator. Please wait...
start "Daybook" "%EMU%" -avd DB35 -port 5586 -no-snapshot -no-boot-anim -no-audio -no-metrics -gpu swiftshader_indirect -cores 2 -memory 1536 -camera-back emulated
:wait
set /a tries=0
:boot
set /a tries+=1
if %tries% GTR 90 goto error
"%ADB%" -s %DEVICE% shell getprop sys.boot_completed 2>nul | findstr /b "1" >nul && goto ready
timeout /t 2 /nobreak >nul
goto boot
:ready
"%ADB%" -s %DEVICE% emu avd name | findstr /b /r "^DB35[^a-zA-Z0-9_]*$" >nul || goto error
"%ADB%" -s %DEVICE% shell dumpsys package personal.shanjian.log | findstr /l "versionName=0.10.1" >nul && goto launch
"%ADB%" -s %DEVICE% install -r "%APK%" || goto error
:launch
"%ADB%" -s %DEVICE% shell am start -W personal.shanjian.log/.Main || goto error
exit /b 0
:error
echo Unable to open the DB35 test device. You can still open web\index.html.
if /i not "%~1"=="--check" pause
exit /b 1
