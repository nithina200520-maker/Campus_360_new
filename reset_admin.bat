@echo off
set PYTHON_EXE=C:\Users\nithi\AppData\Local\Python\pythoncore-3.14-64\python.exe
if not exist "%PYTHON_EXE%" (
    set PYTHON_EXE=python
)
"%PYTHON_EXE%" reset_admin_password.py %*
