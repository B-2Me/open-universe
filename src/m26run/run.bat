@echo off
rem run.bat — moore26 Stage-2 shot runner driver (smatrix conventions:
rem every job lands in its own runs\<lane>-NN\ subdir carrying
rem status.json heartbeat + result.json — nothing flat in cwd).
rem
rem   run.bat jobs-a.txt        -> runs\a-01\ runs\a-02\ ...
rem   run.bat jobs-a.txt 03     -> start at job index 03 (resume)
rem
rem Each jobs-*.txt line is one m26run invocation's args (no --out —
rem this script assigns the subdir). Run several run.bat in parallel
rem cmd windows — one per lane; each exe is single-threaded so one
rem window per free core is optimal.
cd /d "%~dp0"
set JOBS=%~1
if "%JOBS%"=="" set JOBS=jobs-a.txt
set LANE=%JOBS:~-6,2%
set START=%~2
if "%START%"=="" set START=1
set N=0
setlocal enabledelayedexpansion
if not exist runs mkdir runs
echo [%date% %time%] start %JOBS% >> runs\%LANE%.log
for /f "usebackq tokens=* delims=" %%J in (%JOBS%) do (
  set /a N+=1
  call :job !N! "%%J"
)
goto :eof
:job
if %1 LSS %START% goto :eof
set DIR=runs\%LANE%-%1
if not exist "%DIR%" mkdir "%DIR%"
echo [%time%] %DIR% m26run %~2
echo {"job":"%DIR%","args":"%~2"} > "%DIR%\job.json"
m26run.exe %~2 --out=%DIR%
goto :eof
