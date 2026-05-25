from pydantic import BaseModel, Field
from datetime import datetime, date
from typing import Optional

# User Schemas
class UserCreate(BaseModel):
    gender: str
    age: int
    height: float
    weight: float
    activity_level: float = 1.2
    target_weekly_loss: float = 0.5

class UserRead(BaseModel):
    id: int
    gender: str
    age: int
    height: float
    weight: float
    activity_level: float
    target_weekly_loss: float
    daily_calorie_goal: int

    class Config:
        from_attributes = True

class UserUpdate(BaseModel):
    gender: Optional[str] = None
    age: Optional[int] = None
    height: Optional[float] = None
    weight: Optional[float] = None
    activity_level: Optional[float] = None
    target_weekly_loss: Optional[float] = None

# Meal Log Schemas
class MealLogCreate(BaseModel):
    food_name: str
    calories: float
    protein: float
    fat: float
    carbs: float
    image_url: Optional[str] = None

class MealLogRead(BaseModel):
    id: int
    user_id: int
    food_name: str
    calories: float
    protein: float
    fat: float
    carbs: float
    image_url: Optional[str]
    created_at: datetime

    class Config:
        from_attributes = True

# Weight History Schemas
class WeightHistoryCreate(BaseModel):
    weight: float
    recorded_at: Optional[date] = None

class WeightHistoryRead(BaseModel):
    id: int
    user_id: int
    weight: float
    recorded_at: date

    class Config:
        from_attributes = True

# AI Recognition Response Schema
class RecognizeResponse(BaseModel):
    food_name: str
    calories: float
    protein: float
    fat: float
    carbs: float
    confidence: str = "high"

# Dashboard Status Schema
class DailyBudgetStatus(BaseModel):
    daily_calorie_goal: int
    calories_consumed: float
    calories_burned: float  # From activity steps sync
    calories_remaining: float
    protein_goal: float
    protein_consumed: float
    fat_goal: float
    fat_consumed: float
    carbs_goal: float
    carbs_consumed: float
