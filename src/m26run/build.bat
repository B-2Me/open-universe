@echo off
rem build.bat — native moore26 Stage-2 runner. Run from a "x64 Native
rem Tools" prompt or after vcvars64.bat. Self-contained exe: the GPU
rem box (or any Windows box) needs nothing else — moore26 is pure CPU.
rem
rem   /O2 /openmp   host opt + native OpenMP (omp atomic / parallel for)
rem   /MT           static CRT — no redist needed on the remote box
rem /openmp is intentionally OFF: MSVC won't bind _Pragma-in-macro
rem (PROC_NODES) parallel-for — pragmas stay inert warnings and the exe
rem runs single-threaded. Parallelism is process-level (shots are
rem embarrassingly parallel); run.bat splits --shot0 ranges.
cl /nologo /O2 /MT /W3 /wd4068 /D_CRT_SECURE_NO_WARNINGS ^
   m26run.c ..\moore26.c /Fe:m26run.exe
if errorlevel 1 (echo BUILD FAILED & exit /b 1)
echo built m26run.exe — ship with run.bat to the remote box
