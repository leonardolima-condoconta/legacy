FROM python:3.12-slim

RUN apt-get update && apt-get install -y wget && rm -rf /var/lib/apt/lists/* \
  && wget -q https://bin.equinox.io/c/bNyj1mQVY4c/ngrok-v3-stable-linux-amd64.tgz \
  && tar xzf ngrok-v3-stable-linux-amd64.tgz -C /usr/local/bin \
  && rm ngrok-v3-stable-linux-amd64.tgz

WORKDIR /app

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY . .

EXPOSE 8000

CMD ["uvicorn", "main:app", "--host", "0.0.0.0", "--port", "8000"]
