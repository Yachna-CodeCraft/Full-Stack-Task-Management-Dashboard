from fastapi import APIRouter, HTTPException
from passlib.context import CryptContext
from pydantic import BaseModel, EmailStr
from database import users_collection
from utils.jwt_utils import create_access_token

router = APIRouter()
pwd_context = CryptContext(schemes=["bcrypt"], deprecated="auto")

class RegisterIn(BaseModel):
    name: str
    email: EmailStr
    password: str

class LoginIn(BaseModel):
    email: EmailStr
    password: str

@router.post("/register")
async def register(data: RegisterIn):
    if await users_collection.find_one({"email": data.email}):
        raise HTTPException(400, "Email already registered")
    result = await users_collection.insert_one({
        "name":     data.name,
        "email":    data.email,
        "password": pwd_context.hash(data.password),
    })
    token = create_access_token(str(result.inserted_id))
    return {"access_token": token, "token_type": "bearer",
            "user": {"id": str(result.inserted_id), "name": data.name, "email": data.email}}

@router.post("/login")
async def login(data: LoginIn):
    user = await users_collection.find_one({"email": data.email})
    if not user or not pwd_context.verify(data.password, user["password"]):
        raise HTTPException(401, "Invalid email or password")
    uid   = str(user["_id"])
    token = create_access_token(uid)
    return {"access_token": token, "token_type": "bearer",
            "user": {"id": uid, "name": user["name"], "email": user["email"]}}
