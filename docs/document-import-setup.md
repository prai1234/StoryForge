# Experimental document imports
Local development only; disabled by default. Requires Docker, ClamAV clamscan on PATH and updated signatures. Build from root: docker build -t storyforge-extractor:local backend/extractor. Set DOCUMENT_UPLOAD_ENABLED=true in backend/.env only after verifying scanner, worker and upload limits. The API launches a restricted network-disabled container and sends bytes via stdin; temporary scanner file is removed. This is not a production sandbox assurance; Docker access is privileged. For production use a separately managed extraction service without Docker socket access from the API. Upload accepts raw application/octet-stream and encoded X-File-Name header, not the planned multipart job API. Clean text is stored in MongoDB; originals discarded. PDF image-only documents need OCR, DOCX body paragraphs only, TXT UTF-8. No background queue, retry endpoint, durable cleanup, user-wide quotas or transactional import/delete coordination. Test scanner failure, malformed documents, timeouts, cross-user access and concurrency before enabling.

## Windows PowerShell setup (local development)
1. Install Docker Desktop from https://docs.docker.com/desktop/setup/install/windows-install/. If Virtual Machine Platform is disabled, run in administrator PowerShell: `Enable-WindowsOptionalFeature -Online -FeatureName VirtualMachinePlatform -All`, then restart Windows. Open Docker Desktop and verify with `docker run hello-world`.
2. Install the appropriate ClamAV Windows MSI from https://www.clamav.net/downloads (x64 for the tested AMD64 computer). In administrator PowerShell, run:

```powershell
cd "C:\Program Files\ClamAV"
Copy-Item .\conf_examples\freshclam.conf.sample .\freshclam.conf
notepad freshclam.conf
```
Comment out the standalone `Example` line as `#Example`, save, then run `.\freshclam.exe`. Confirm daily, main and bytecode database tests pass. Refresh signatures regularly; one successful update is not an ongoing update schedule.
3. In a regular PowerShell window, from the repository root:

```powershell
$env:Path += ";C:\Program Files\ClamAV"
clamscan --version
docker build -t storyforge-extractor:local backend/extractor
docker images
```
The PATH addition applies to that terminal and its child processes. Adjust the path for a non-default install. Keep Docker Desktop running. Set DOCUMENT_UPLOAD_ENABLED=true in your existing backend/.env, without changing secrets or committing it. Stop any existing dev server and start `npm.cmd run dev` in the same regular terminal so Node inherits PATH. Open http://localhost:5173, select a project, then Reference Documents and upload a non-sensitive test file. The user reported DOCX upload success on this setup; other formats and security failure cases still require verification. Leave uploads disabled for installations without the scanner and worker.
