from fastapi import APIRouter, Depends, HTTPException, Query
from sqlmodel import Session, select
from datetime import datetime, date, timedelta
from typing import List
from app.database import get_session
from app.models import MealLog, User, WeightHistory
from app.schemas import DailyBudgetStatus, WeightHistoryCreate, WeightHistoryRead

router = APIRouter(prefix="/api/stats", tags=["Stats"])

@router.get("/budget", response_model=DailyBudgetStatus)
def get_daily_budget(
    activity_burned: float = Query(0.0, description="今日運動消耗卡路里(步數換算)"),
    session: Session = Depends(get_session)
):
    """
    計算今日剩餘熱量預算與三大營養素攝取狀況
    公式：剩餘熱量 = 每日目標熱量 - 今日已攝取 + 運動消耗
    """
    user = session.exec(select(User)).first()
    if not user:
        # 若無使用者，回傳全為 0 的初始狀態
        return DailyBudgetStatus(
            daily_calorie_goal=0,
            calories_consumed=0,
            calories_burned=0,
            calories_remaining=0,
            protein_goal=0,
            protein_consumed=0,
            fat_goal=0,
            fat_consumed=0,
            carbs_goal=0,
            carbs_consumed=0
        )

    # 取得今天零點至今的飲食紀錄
    today_start = datetime.combine(date.today(), datetime.min.time())
    today_end = datetime.combine(date.today(), datetime.max.time())
    
    statement = select(MealLog).where(
        MealLog.user_id == user.id,
        MealLog.created_at >= today_start,
        MealLog.created_at <= today_end
    )
    today_meals = session.exec(statement).all()

    # 加總已攝取
    calories_consumed = sum(meal.calories for meal in today_meals)
    protein_consumed = sum(meal.protein for meal in today_meals)
    fat_consumed = sum(meal.fat for meal in today_meals)
    carbs_consumed = sum(meal.carbs for meal in today_meals)

    # 計算建議三大營養素目標量 (克數)
    # 建議熱量配比：蛋白質 25% (4 kcal/g)、脂肪 25% (9 kcal/g)、碳水化合物 50% (4 kcal/g)
    protein_goal = (user.daily_calorie_goal * 0.25) / 4
    fat_goal = (user.daily_calorie_goal * 0.25) / 9
    carbs_goal = (user.daily_calorie_goal * 0.50) / 4

    calories_remaining = user.daily_calorie_goal - calories_consumed + activity_burned

    return DailyBudgetStatus(
        daily_calorie_goal=user.daily_calorie_goal,
        calories_consumed=round(calories_consumed, 1),
        calories_burned=round(activity_burned, 1),
        calories_remaining=round(calories_remaining, 1),
        protein_goal=round(protein_goal, 1),
        protein_consumed=round(protein_consumed, 1),
        fat_goal=round(fat_goal, 1),
        fat_consumed=round(fat_consumed, 1),
        carbs_goal=round(carbs_goal, 1),
        carbs_consumed=round(carbs_consumed, 1)
    )

@router.get("/weight", response_model=List[WeightHistoryRead])
def get_weight_history(session: Session = Depends(get_session)):
    """
    獲取所有體重歷史紀錄，依日期升序排列 (方便 Recharts 畫折線圖)
    """
    user = session.exec(select(User)).first()
    if not user:
        return []
    
    statement = select(WeightHistory).where(WeightHistory.user_id == user.id).order_by(WeightHistory.recorded_at.asc())
    weights = session.exec(statement).all()
    return weights

@router.post("/weight", response_model=WeightHistoryRead)
def add_or_update_weight(data: WeightHistoryCreate, session: Session = Depends(get_session)):
    """
    紀錄體重。若同一天已有紀錄，則覆蓋更新；否則新增。
    """
    user = session.exec(select(User)).first()
    if not user:
        raise HTTPException(
            status_code=400,
            detail="請先在個人設定頁面建立使用者設定檔，才能記錄體重。"
        )
    
    target_date = data.recorded_at if data.recorded_at else date.today()
    
    # 檢查該日期是否已有記錄
    statement = select(WeightHistory).where(
        WeightHistory.user_id == user.id,
        WeightHistory.recorded_at == target_date
    )
    db_weight = session.exec(statement).first()
    
    if db_weight:
        db_weight.weight = data.weight
    else:
        db_weight = WeightHistory(
            user_id=user.id,
            weight=data.weight,
            recorded_at=target_date
        )
    
    session.add(db_weight)
    
    # 順便更新 User 表的最新體重
    user.weight = data.weight
    session.add(user)
    
    session.commit()
    session.refresh(db_weight)
    return db_weight

@router.delete("/weight/{weight_id}")
def delete_weight(weight_id: int, session: Session = Depends(get_session)):
    """
    刪除特定體重紀錄
    """
    weight = session.get(WeightHistory, weight_id)
    if not weight:
        raise HTTPException(status_code=404, detail="找不到該體重紀錄")
    session.delete(weight)
    session.commit()
    return {"message": "體重紀錄已刪除"}
