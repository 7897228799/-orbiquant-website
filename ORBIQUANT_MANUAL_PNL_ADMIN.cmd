@echo off
cd /d "%~dp0"
where py >nul 2>nul
if %errorlevel%==0 (py -3 "tools\OrbiquantDailyPnL\admin.py" --root "%cd%") else (python "tools\OrbiquantDailyPnL\admin.py" --root "%cd%")
pause
