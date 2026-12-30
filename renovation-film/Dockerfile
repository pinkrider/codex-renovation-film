FROM debian:bookworm-slim
RUN apt-get update && apt-get install -y --no-install-recommends g++ ffmpeg python3 && rm -rf /var/lib/apt/lists/*
COPY scripts /tool/scripts
COPY engine /tool/engine
ENTRYPOINT ["python3","/tool/scripts/run.py"]
