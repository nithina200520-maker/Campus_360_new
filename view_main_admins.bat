@echo off
echo ========================================================
echo Fetching Registered Main Administrators...
echo ========================================================
set "PATH=C:\Users\nithi\AppData\Local\Python\pythoncore-3.14-64;C:\Users\nithi\AppData\Local\Python\bin;%PATH%"
"C:\Users\nithi\AppData\Local\Python\pythoncore-3.14-64\python.exe" view_main_admins.py
pause
