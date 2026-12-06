FROM python:3.12-slim
RUN apt-get update && apt-get install -y --no-install-recommends poppler-utils && rm -rf /var/lib/apt/lists/*
COPY extract.py /app/extract.py
USER 65534:65534
ENTRYPOINT ["python","-I","/app/extract.py"]
