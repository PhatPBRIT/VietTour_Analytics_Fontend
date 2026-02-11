@echo off
echo Testing Real Backend Connection...
echo ================================

echo 1. Testing Swagger UI...
powershell -Command "try { Invoke-WebRequest -Uri 'https://localhost:7079/swagger/index.html' -UseBasicParsing | Out-Null; Write-Host '✅ Swagger accessible' } catch { Write-Host '❌ Swagger not accessible:' $_.Exception.Message }"

echo.
echo 2. Testing API endpoints...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'https://localhost:7079/api/stats/top-provinces-alltime' -UseBasicParsing; Write-Host '✅ Top Provinces endpoint working - Status:' $response.StatusCode } catch { Write-Host '❌ Top Provinces endpoint error:' $_.Exception.Message }"

echo.
echo 3. Testing Master Provinces...
powershell -Command "try { $response = Invoke-WebRequest -Uri 'https://localhost:7079/api/master/provinces' -UseBasicParsing; Write-Host '✅ Master Provinces endpoint working - Status:' $response.StatusCode } catch { Write-Host '❌ Master Provinces endpoint error:' $_.Exception.Message }"

echo.
echo ================================
echo Backend Test Complete!
echo Now run: ng serve --port 4200
pause