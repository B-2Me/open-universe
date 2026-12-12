@echo off
rem m26watch.bat <lane> — moore26 job watcher (the m26run analog of
rem `smatrix serve`): watches queues\<lane>\*.job and runs each into
rem runs\<lane>-<jobname>\ with status.json heartbeat + result.json.
rem
rem Submit side (from the other machine over the share): drop a
rem one-line .job file into queues\<lane>\ containing the m26run args,
rem e.g. queues\a\slits-main.job holds `--arm=slits --shots=150 --dials=23f,a00`
rem
rem Run one watcher per free core (lanes a/b/c/d…), each in its own
rem cmd window — they share the runs\ tree safely (unique dirs).
cd /d "%~dp0"
setlocal enabledelayedexpansion
set LANE=%~1
if "%LANE%"=="" set LANE=a
if not exist queues\%LANE%\done mkdir queues\%LANE%\done
if not exist runs mkdir runs
echo [%date% %time%] m26watch lane %LANE% up
:loop
for %%F in (queues\%LANE%\*.job) do (
  set "JN=%%~nF"
  set "DIR=runs\%LANE%-%%~nF"
  set /p ARGS=<"%%F"
  move "%%F" "queues\%LANE%\done\%%~nxF" >nul
  if not exist "!DIR!" mkdir "!DIR!"
  echo {"job":"!DIR!","args":"!ARGS!","queued":"%date% %time%"} > "!DIR!\job.json"
  echo [%time%] !DIR! m26run !ARGS!
  m26run.exe !ARGS! --out="!DIR!"
)
timeout /t 5 /nobreak >nul
goto loop
