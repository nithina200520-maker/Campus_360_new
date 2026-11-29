@echo off
setlocal
echo ========================================================
echo Starting Smart Campus 360 Local Development Servers...
echo ========================================================

set "PY_EXE=C:\Users\nithi\AppData\Local\Python\pythoncore-3.14-64\python.exe"
if not exist "%PY_EXE%" set "PY_EXE=C:\Users\nithi\AppData\Local\Python\bin\python.exe"
if not exist "%PY_EXE%" set "PY_EXE=python"

set "PATH=C:\Users\nithi\AppData\Local\Python\pythoncore-3.14-64;C:\Users\nithi\AppData\Local\Python\bin;%PATH%"
"%PY_EXE%" run.py
pause
