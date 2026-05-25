import os
import uuid
import shutil
from fastapi import APIRouter, Depends, HTTPException, UploadFile, File, status
from sqlmodel import Session, select
from typing import List, Optional
from datetime import datetime, date
from app.database import get_session
from app.models import MealLog, User
from app.schemas import MealLogCreate, MealLogRead, RecognizeResponse
from app.services.ai_vision import AIVisionService

router = APIRouter(prefix="/api/meals", tags=["Meals"])

# 上傳圖片的存儲目錄
UPLOAD_DIR = os.path.join(os.path.dirname(os.path.dirname(os.path.dirname(__file__))), "uploads")

@router.post("/recognize")
def recognize_meal(file: UploadFile = File(...)):
    """
    上傳食物照片，儲存至本地 uploads/ 目錄，並呼叫 AI 辨識。
    """
    if not os.path.exists(UPLOAD_DIR):
        os.makedirs(UPLOAD_DIR)

    # 生成不重複的檔名
    file_extension = os.path.splitext(file.filename)[1]
    unique_filename = f"{uuid.uuid4().hex}{file_extension}"
    file_path = os.path.join(UPLOAD_DIR, unique_filename)

    # 寫入檔案
    try:
        with open(file_path, "wb") as buffer:
            shutil.copyfileobj(file.file, buffer)
    except Exception as e:
        raise HTTPException(
            status_code=status.HTTP_500_INTERNAL_SERVER_ERROR,
            detail=f"圖片儲存失敗: {str(e)}"
        )

    # 執行 AI 辨識
    result = AIVisionService.recognize_food_image(file_path)
    
    # 拼裝相對路徑網址，供前端讀取圖片
    # 預期 FastAPI main.py 會將 /uploads 掛載到 uploads 資料夾
    image_url = f"/uploads/{unique_filename}"
    
    return {
        "food_name": result["food_name"],
        "calories": result["calories"],
        "protein": result["protein"],
        "fat": result["fat"],
        "carbs": result["carbs"],
        "image_url": image_url,
        "confidence": result.get("confidence", "high")
    }

@router.post("/log", response_model=MealLogRead)
def log_meal(meal_data: MealLogCreate, session: Session = Depends(get_session)):
    """
    儲存一筆飲食紀錄（不論是 AI 辨識後的確認，或是手動輸入）
    """
    # 取得當前唯一使用者
    user = session.exec(select(User)).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_400_BAD_REQUEST,
            detail="請先在個人設定頁面建立使用者設定檔，才能開始記錄飲食。"
        )
    
    db_meal = MealLog(
        user_id=user.id,
        food_name=meal_data.food_name,
        calories=meal_data.calories,
        protein=meal_data.protein,
        fat=meal_data.fat,
        carbs=meal_data.carbs,
        image_url=meal_data.image_url,
        created_at=datetime.now()
    )
    
    session.add(db_meal)
    session.commit()
    session.refresh(db_meal)
    return db_meal

@router.get("", response_model=List[MealLogRead])
def get_meals(session: Session = Depends(get_session)):
    """
    獲取所有飲食紀錄（以時間降序排列）
    """
    statement = select(MealLog).order_by(MealLog.created_at.desc())
    meals = session.exec(statement).all()
    return meals

@router.delete("/{meal_id}")
def delete_meal(meal_id: int, session: Session = Depends(get_session)):
    """
    刪除特定飲食紀錄
    """
    meal = session.get(MealLog, meal_id)
    if not meal:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="找不到該飲食紀錄"
        )
    session.delete(meal)
    session.commit()
    return {"message": "飲食紀錄已成功刪除"}
