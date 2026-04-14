# Check the latest appointments in the database
$apiUrl = "http://localhost:8081/api/appointments/doctor/requests"

try {
    Write-Host "📡 Checking Database for latest requests..." -ForegroundColor Cyan
    # Note: Calling the standard list endpoint to see all
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/appointments/doctor" -Method Get -ErrorAction Stop
    
    Write-Host "✅ Found $($response.Count) total appointments for this doctor." -ForegroundColor Green
    
    if ($response.Count -gt 0) {
        $response | Select-Object -First 5 | ForEach-Object {
            Write-Host "----------------------------------" -ForegroundColor Gray
            Write-Host "ID: $($_.id)"
            Write-Host "Doctor: $($_.doctorName) (ID: $($_.doctorId))"
            Write-Host "Patient: $($_.patientName) (ID: $($_.patientId))"
            Write-Host "Status: $($_.status)" -ForegroundColor Yellow
            Write-Host "Date: $($_.slotIso)"
        }
    }
    else {
        Write-Host "ℹ️ No appointments found in database for this doctor." -ForegroundColor Red
    }
}
catch {
    Write-Host "❌ API check failed. Make sure the backend is running!" -ForegroundColor Red
}

try {
    Write-Host "📡 Checking Database for latest requests..." -ForegroundColor Cyan
    # Note: Calling the standard list endpoint to see all
    $response = Invoke-RestMethod -Uri "http://localhost:8081/api/appointments/doctor" -Method Get -ErrorAction Stop
    
    Write-Host "✅ Found $($response.Count) total appointments for this doctor." -ForegroundColor Green
    
    if ($response.Count -gt 0) {
        $response | Select-Object -First 5 | ForEach-Object {
            Write-Host "----------------------------------" -ForegroundColor Gray
            Write-Host "ID: $($_.id)"
            Write-Host "Doctor: $($_.doctorName) (ID: $($_.doctorId))"
            Write-Host "Patient: $($_.patientName) (ID: $($_.patientId))"
            Write-Host "Status: $($_.status)" -ForegroundColor Yellow
            Write-Host "Date: $($_.slotIso)"
        }
    }
    else {
        Write-Host "ℹ️ No appointments found in database for this doctor." -ForegroundColor Red
    }
}
catch {
    Write-Host "❌ API check failed. Make sure the backend is running!" -ForegroundColor Red
}
