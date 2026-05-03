import os

SECRET_KEY = os.getenv("SECRET_KEY", "taskflow-secret-key-change-in-production")
ALGORITHM  = "HS256"
TOKEN_EXPIRE_MINUTES = 60 * 24   # 24 hours
