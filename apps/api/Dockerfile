FROM python:3.12-slim

WORKDIR /app

ENV PYTHONDONTWRITEBYTECODE=1 \
    PYTHONUNBUFFERED=1

COPY requirements.txt .
RUN pip install --no-cache-dir -r requirements.txt

COPY app ./app

EXPOSE 8000

# 启动时自动建表；数据库为空时写入演示种子数据（可用 YXL_SEED_DEMO_DATA=false 关闭）
CMD ["uvicorn", "app.main:app", "--host", "0.0.0.0", "--port", "8000"]
