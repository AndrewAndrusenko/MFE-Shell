@echo off
rd /s /q c:\!Development\!Projects\Prod-Server-3A\dist\public\apps\mfe

mkdir c:\!Development\!Projects\Prod-Server-3A\dist\public\apps\mfe

xcopy /s /y c:\!Development\!Projects\MFE-Shell\dist\mfe-shell\browser c:\!Development\!Projects\Prod-Server-3A\dist\public\apps\mfe

xcopy /y /r /h "c:\!Development\!Projects\Prod-Server-3A\dist\public\apps\mfe\federation.manifest.prod.json" "c:\!Development\!Projects\Prod-Server-3A\dist\public\apps\mfe\federation.manifest.json"
