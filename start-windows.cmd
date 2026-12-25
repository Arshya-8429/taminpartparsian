@echo off
setlocal
cd /d "%~dp0"
set "work=%CD%\.codex-work"
set "php=php.exe"
set "private=%CD%\storage"
if exist "%CD%\..\.codex-work\tpp-01a27622\tools\php\php.exe" (
  set "work=%CD%\..\.codex-work"
  set "php=%CD%\..\.codex-work\tpp-01a27622\tools\php\php.exe"
  set "private=%CD%\..\.codex-work\tpp-01a27622\data"
)
set "TEMP=%work%\tmp"
set "TMP=%TEMP%"
set "TMPDIR=%TEMP%"
set "XDG_CACHE_HOME=%work%\cache"
set "npm_config_cache=%XDG_CACHE_HOME%\npm"
set "PIP_CACHE_DIR=%XDG_CACHE_HOME%\pip"
set "UV_CACHE_DIR=%XDG_CACHE_HOME%\uv"
if not exist "%TEMP%" mkdir "%TEMP%"
if not exist "%XDG_CACHE_HOME%" mkdir "%XDG_CACHE_HOME%"
if not defined TPP_HOME set "TPP_HOME=%private%"
set "TPP_URL=http://127.0.0.1:8791"
if exist "%work%\tpp-01a27622\tools\php\php.ini" set "PHPRC=%work%\tpp-01a27622\tools\php\php.ini"
"%php%" -d upload_max_filesize=5M -d post_max_size=7M bin\admin.php init
if errorlevel 1 goto failed
echo.
echo Website   %TPP_URL%/
echo Admin     %TPP_URL%/admin
echo Keep this window open. Press Ctrl+C to stop the server.
"%php%" -d upload_max_filesize=5M -d post_max_size=7M -S 127.0.0.1:8791 -t public router.php
if not errorlevel 1 exit /b 0
:failed
echo Check PHP, SQLite, fileinfo, mbstring and whether port 8791 is already in use.
pause
exit /b 1
