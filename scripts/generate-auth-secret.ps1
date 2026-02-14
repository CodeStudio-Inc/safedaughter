param(
  [int]$Length = 48
)

$bytes = New-Object byte[] $Length
$random = [System.Security.Cryptography.RandomNumberGenerator]::Create()
$random.GetBytes($bytes)
$random.Dispose()

[Convert]::ToBase64String($bytes)
