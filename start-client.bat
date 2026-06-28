@echo off
chcp 65001 >nul 2>&1
setlocal enabledelayedexpansion

REM ============================================================
REM  XiaoLiCode Client 一键启动脚本 (Windows)
REM  使用方法：双击本文件，或在项目根目录运行 start-client.bat
REM ============================================================

cd /d "%~dp0"

REM --- 1. 检测 bun ------------------------------------------------
set "PATH=%APPDATA%\npm;%PATH%"
where bun.cmd >nul 2>&1
if %ERRORLEVEL% NEQ 0 (
  where bun.exe >nul 2>&1
)
if %ERRORLEVEL% NEQ 0 (
  echo.
  echo [ERROR] 未找到 bun。
  echo 请先安装：npm install -g bun
  echo.
  pause
  exit /b 1
)

REM --- 2. 首次运行自动安装依赖 ------------------------------------
if not exist "%~dp0node_modules" (
  echo.
  echo [INFO] 未检测到 node_modules，正在安装依赖...
  bun install
  if %ERRORLEVEL% NEQ 0 (
    echo.
    echo [ERROR] 依赖安装失败。
    pause
    exit /b 1
  )
)

REM --- 3. 启动 Web Client -----------------------------------------
set "CLIENT_URL=http://127.0.0.1:5173"

echo.
echo ============================================================
echo  XiaoLiCode Client 正在启动...
echo.
echo  访问地址：%CLIENT_URL%
echo  停止服务：在本窗口按 Ctrl+C
echo ============================================================
echo.

REM 延迟打开浏览器，避免 Vite 尚未完成启动。
start "" cmd /c "timeout /t 2 /nobreak >nul && start "" "%CLIENT_URL%""

bun run client:dev -- --host 127.0.0.1 --port 5173 --strictPort

echo.
echo [INFO] Client 服务已退出。
pause
