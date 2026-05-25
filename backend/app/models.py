from datetime import datetime, date
from typing import Optional
from sqlmodel import SQLModel, Field, Relationship

class User(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    gender: str  # "male" or "female"
    age: int
    height: float  # cm
    weight: float  # kg
    activity_level: float  # e.g., 1.2 to 1.9
    target_weekly_loss: float = Field(default=0.5)  # kg
    daily_calorie_goal: int

    # Relationships
    meals: list["MealLog"] = Relationship(back_populates="user", cascade_delete=True)
    weights: list["WeightHistory"] = Relationship(back_populates="user", cascade_delete=True)

class MealLog(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    food_name: str
    calories: float = Field(default=0.0)
    protein: float = Field(default=0.0)
    fat: float = Field(default=0.0)
    carbs: float = Field(default=0.0)
    image_url: Optional[str] = Field(default=None)  # Relative path to uploads/
    created_at: datetime = Field(default_factory=datetime.now)

    # Relationships
    user: Optional[User] = Relationship(back_populates="meals")

class WeightHistory(SQLModel, table=True):
    id: Optional[int] = Field(default=None, primary_key=True)
    user_id: int = Field(foreign_key="user.id")
    weight: float
    recorded_at: date = Field(default_factory=date.today)

    # Relationships
    user: Optional[User] = Relationship(back_populates="weights")
