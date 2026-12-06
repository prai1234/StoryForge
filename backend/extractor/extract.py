import sys, io, zipfile, subprocess, xml.etree.ElementTree as ET, tempfile, pathlib
LIMIT=1048576
data=sys.stdin.buffer.read(20*1024*1024+1)
fmt=sys.argv[1]
if len(data)>20*1024*1024: raise ValueError("size")
if fmt=="txt":
    if len(data)>5*1024*1024: raise ValueError("size")
    text=data.decode("utf-8-sig")
    if "\x00" in text: raise ValueError("binary")
elif fmt=="docx":
    with zipfile.ZipFile(io.BytesIO(data)) as z:
        entries=z.infolist()
        if len(entries)>5000 or sum(i.file_size for i in entries)>100*1024*1024: raise ValueError("archive limit")
        if any(i.flag_bits&1 or i.filename.startswith("/") or ".." in pathlib.PurePosixPath(i.filename).parts for i in entries): raise ValueError("archive")
        if "[Content_Types].xml" not in z.namelist() or "word/document.xml" not in z.namelist(): raise ValueError("structure")
        info=z.getinfo("word/document.xml")
        if info.file_size>8*1024*1024: raise ValueError("xml limit")
        raw=z.read(info)
        if b"<!DOCTYPE" in raw.upper() or b"<!ENTITY" in raw.upper(): raise ValueError("xml declaration")
        root=ET.fromstring(raw)
        ns="{http://schemas.openxmlformats.org/wordprocessingml/2006/main}"
        text="\n".join("".join(t.text or "" for t in p.iter(ns+"t")) for p in root.iter(ns+"p"))
elif fmt=="pdf":
    with tempfile.TemporaryDirectory() as d:
        f=pathlib.Path(d)/"source.pdf";f.write_bytes(data)
        info=subprocess.run(["pdfinfo",str(f)],capture_output=True,check=True,timeout=8).stdout.decode("utf-8","replace")
        pages=[int(l.split(":",1)[1]) for l in info.splitlines() if l.startswith("Pages:")]
        if not pages or pages[0]>500: raise ValueError("page limit")
        p=subprocess.run(["pdftotext","-enc","UTF-8",str(f),"-"],capture_output=True,check=True,timeout=20)
        text=p.stdout.decode("utf-8")
else: raise ValueError("format")
out=text.replace("\r\n","\n").replace("\r","\n").strip().encode("utf-8")
if len(out)>LIMIT or not out: raise ValueError("text limit")
sys.stdout.buffer.write(out)
