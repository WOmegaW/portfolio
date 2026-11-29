@echo off
chcp 65001 >nul
title WI-RAY
cd /d "%~dp0"

rem ---- 1. Ищем Python ----
set "PYEXE="
py -3 -c "import sys" >nul 2>nul && set "PYEXE=py -3"
if defined PYEXE goto havepy
python -c "import sys" >nul 2>nul && set "PYEXE=python"
if defined PYEXE goto havepy
for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python3*") do if exist "%%D\python.exe" set "PYEXE="%%D\python.exe""
if defined PYEXE goto havepy

rem ---- 2. Python нет: ставим сами ----
echo.
echo  Python не найден. Устанавливаю Python 3.12 — бесплатно, около минуты.
echo  Если Windows спросит разрешение — нажмите «Да».
echo.
winget install -e --id Python.Python.3.12 --scope user --silent --accept-package-agreements --accept-source-agreements
for /d %%D in ("%LOCALAPPDATA%\Programs\Python\Python3*") do if exist "%%D\python.exe" set "PYEXE="%%D\python.exe""
if defined PYEXE goto havepy
echo.
echo  Не получилось поставить Python автоматически.
echo  Сейчас откроется python.org: скачайте установщик, ОБЯЗАТЕЛЬНО отметьте
echo  «Add python.exe to PATH», установите и снова дважды щёлкните этот файл.
start "" https://www.python.org/downloads/windows/
pause
exit /b 1

:havepy
rem ---- 3. Свежая версия программы (без интернета — та, что уже есть) ----
echo  Скачиваю свежую версию wiray.py...
curl.exe -L -s -f -o wiray.new https://womegaw.github.io/portfolio/wiray/sensor/wiray.py && move /y wiray.new wiray.py >nul
if exist wiray.new del wiray.new
if not exist "wiray.py" (
  echo  Не удалось скачать wiray.py. Проверьте интернет и запустите снова.
  pause
  exit /b 1
)

rem ---- 4. Запуск. Окно не закрывайте, пока пользуетесь радаром ----
%PYEXE% wiray.py %*
echo.
pause
