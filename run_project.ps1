Write-Host "Starting Campus Connect..."

# Start BackEnd
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Wealth\Downloads\campusconnect (1)\campusconnect\BackEnd'; npm run dev" -WindowStyle Normal

# Start FrontEnd
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Wealth\Downloads\campusconnect (1)\campusconnect\FrontEnd'; npm run dev" -WindowStyle Normal

# Start FaceService with waitless production server
Start-Process powershell -ArgumentList "-NoExit", "-Command", "cd 'c:\Users\Wealth\Downloads\campusconnect (1)\campusconnect\FaceService'; .\venv\Scripts\python.exe -m app" -WindowStyle Normal

Write-Host "All services have been started in new windows!"
