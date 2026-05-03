# MongoDB async connection using Motor
from motor.motor_asyncio import AsyncIOMotorClient
import os

MONGO_URI     = os.getenv("MONGO_URI", "mongodb://localhost:27017")
DATABASE_NAME = "taskflow_db"

client = AsyncIOMotorClient(MONGO_URI)
db     = client[DATABASE_NAME]

users_collection = db["users"]
tasks_collection = db["tasks"]
