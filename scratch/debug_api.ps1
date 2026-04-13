# Diagnostic script to check if the backend is returning requests
$apiUrl = "http://localhost:8081/api/appointments/doctor/requests"

try {
    Write-Host "📡 Querying backend at $apiUrl..." -ForegroundColor Cyan
    $response = Invoke-RestMethod -Uri $apiUrl -Method Get -ErrorAction Stop
    
    Write-Host "✅ Backend responded successfully!" -ForegroundColor Green
    Write-Host "📊 Number of requests found: $($response.Count)" -ForegroundColor Yellow
    
    if ($response.Count -gt 0) {
        Write-Host "📝 Sample Data:"
        $response | Select-Object -First 3 | ConvertTo-Json
    } else {
        Write-Host "ℹ️ No pending requests (status 'REQUESTED') found in the database." -ForegroundColor Gray
    }
} catch {
    Write-Host "❌ API Call Failed!" -ForegroundColor Red
    Write-Host "Error: $($_.Exception.Message)"
    if ($_.Exception.Response) {
        Write-Host "Status Code: $($_.Exception.Response.StatusCode)"
    }
}
