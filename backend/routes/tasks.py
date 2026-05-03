from fastapi import APIRouter, HTTPException, Depends
from pydantic import BaseModel
from typing import Optional
from bson import ObjectId
from datetime import datetime
from database import tasks_collection
from utils.jwt_utils import get_current_user

router = APIRouter()

class TaskIn(BaseModel):
    title: str

class TaskUpdate(BaseModel):
    title:     Optional[str]  = None
    completed: Optional[bool] = None

def serialize(t):
    return {"id": str(t["_id"]), "title": t["title"],
            "completed": t.get("completed", False),
            "created_at": t.get("created_at", "")}

@router.get("/")
async def get_tasks(user=Depends(get_current_user)):
    uid    = str(user["_id"])
    cursor = tasks_collection.find({"user_id": uid}).sort("created_at", -1)
    return [serialize(t) for t in await cursor.to_list(100)]

@router.post("/")
async def create_task(data: TaskIn, user=Depends(get_current_user)):
    doc = {"title": data.title, "completed": False,
           "user_id": str(user["_id"]), "created_at": datetime.utcnow().isoformat()}
    result = await tasks_collection.insert_one(doc)
    doc["_id"] = result.inserted_id
    return serialize(doc)

@router.put("/{task_id}")
async def update_task(task_id: str, data: TaskUpdate, user=Depends(get_current_user)):
    uid    = str(user["_id"])
    update = {k: v for k, v in data.dict().items() if v is not None}
    if not update:
        raise HTTPException(400, "Nothing to update")
    await tasks_collection.update_one(
        {"_id": ObjectId(task_id), "user_id": uid}, {"$set": update})
    updated = await tasks_collection.find_one({"_id": ObjectId(task_id)})
    if not updated:
        raise HTTPException(404, "Task not found")
    return serialize(updated)

@router.delete("/{task_id}")
async def delete_task(task_id: str, user=Depends(get_current_user)):
    uid = str(user["_id"])
    res = await tasks_collection.delete_one({"_id": ObjectId(task_id), "user_id": uid})
    if res.deleted_count == 0:
        raise HTTPException(404, "Task not found")
    return {"message": "Deleted"}
