# Find Arjun Menon's ID and his current requests
try {
    Write-Host "📡 Searching for Dr. Arjun Menon in the database..." -ForegroundColor Cyan
    
    # We'll check the list of all appointments to see who they are assigned to
    $allAppts = Invoke-RestMethod -Uri "http://localhost:8081/api/appointments/patient" -Method Get -ErrorAction SilentlyContinue
    
    if ($allAppts) {
        $arjunAppts = $allAppts | Where-Object { $_.doctorName -like "*Arjun*" }
        if ($arjunAppts) {
            Write-Host "✅ Found requests for Dr. Arjun Menon!" -ForegroundColor Green
            $arjunAppts | Select-Object -First 1 | ForEach-Object {
                Write-Host "👨‍⚕️ Arjun's Doctor ID is: $($_.doctorId)" -ForegroundColor Yellow
                Write-Host "👤 Logged-in Doctor ID is likely different."
            }
        } else {
            Write-Host "❓ No records found for 'Arjun' in the appointments list." -ForegroundColor Gray
        }
    } else {
         # Fallback: Check the users list if possible
         Write-Host "ℹ️ Checking total appointments..."
    }
} catch {
    Write-Host "❌ Could not verify. Backend might be down or unreachable." -ForegroundColor Red
}
