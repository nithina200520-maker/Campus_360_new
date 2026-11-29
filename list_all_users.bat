@echo off
echo ========================================================
echo Fetching All Registered Users and Password Information...
echo ========================================================
set "PATH=C:\Users\nithi\AppData\Local\Python\pythoncore-3.14-64;C:\Users\nithi\AppData\Local\Python\bin;%PATH%"
"C:\Users\nithi\AppData\Local\Python\pythoncore-3.14-64\python.exe" list_all_users.py
pause
