@echo off
chcp 65001 >nul
cd /d "%~dp0"
echo ==========================================
echo   API运营端平台 - 一键同步上线
echo ==========================================
git add -A
git commit -m "update %date% %time%"
git push origin main
echo.
echo 已提交并推送。等待 1-2 分钟后访问：
echo https://q859809381.github.io/api-operate-platform/
echo.
pause
