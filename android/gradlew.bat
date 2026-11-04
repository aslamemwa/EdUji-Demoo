@rem Gradle wrapper bootstrap batch script
@echo off
set DIRNAME=%~dp0
set WRAPPER_JAR=%DIRNAME%gradle\wrapper\gradle-wrapper.jar

if exist "%WRAPPER_JAR%" (
    if defined JAVA_HOME (
        set "JAVACMD=%JAVA_HOME%\bin\java.exe"
    ) else (
        set "JAVACMD=java.exe"
    )
    "%JAVACMD%" -jar "%WRAPPER_JAR%" %*
) else (
    where gradle >nul 2>nul
    if %ERRORLEVEL% equ 0 (
        gradle %*
    ) else (
        echo Error: Gradle wrapper jar not found at %WRAPPER_JAR% and gradle is not on PATH. >&2
        exit /b 1
    )
)
