@echo off
echo Compiling Java OOP sources...
if not exist out mkdir out
dir /s /B java-src\*.java > sources.txt
javac -d out @sources.txt
if errorlevel 1 (
    echo Failed to compile Java sources. Ensure JDK 17+ is installed and on PATH.
    pause
    exit /b 1
)
del sources.txt
echo Running Java OOP verification...
java -cp out com.campus.Main --verify
echo Starting Java OOP HTTP Server on http://localhost:8080 ...
java -cp out com.campus.Main
pause
