from fastapi import APIRouter, Depends, HTTPException, status
from sqlmodel import Session, select
from datetime import date
from app.database import get_session
from app.models import User, WeightHistory
from app.schemas import UserCreate, UserRead, UserUpdate
from app.services.health_math import HealthCalculator

router = APIRouter(prefix="/api/user", tags=["User"])

@router.get("", response_model=UserRead)
def get_user(session: Session = Depends(get_session)):
    # 由於是本機單用戶模式，我們取第一個使用者即可
    statement = select(User)
    user = session.exec(statement).first()
    if not user:
        raise HTTPException(
            status_code=status.HTTP_404_NOT_FOUND,
            detail="尚未建立使用者設定檔，請先進行設定。"
        )
    return user

@router.post("", response_model=UserRead)
def create_or_update_user(user_data: UserCreate, session: Session = Depends(get_session)):
    # 計算 TDEE
    tdee = HealthCalculator.calculate_tdee(
        gender=user_data.gender,
        weight=user_data.weight,
        height=user_data.height,
        age=user_data.age,
        activity_level=user_data.activity_level
    )
    
    # 計算每日目標熱量
    daily_goal = HealthCalculator.calculate_daily_goal(tdee, user_data.target_weekly_loss)

    statement = select(User)
    db_user = session.exec(statement).first()

    if db_user:
        # 更新現有使用者
        db_user.gender = user_data.gender
        db_user.age = user_data.age
        db_user.height = user_data.height
        db_user.weight = user_data.weight
        db_user.activity_level = user_data.activity_level
        db_user.target_weekly_loss = user_data.target_weekly_loss
        db_user.daily_calorie_goal = daily_goal
    else:
        # 建立新使用者
        db_user = User(
            gender=user_data.gender,
            age=user_data.age,
            height=user_data.height,
            weight=user_data.weight,
            activity_level=user_data.activity_level,
            target_weekly_loss=user_data.target_weekly_loss,
            daily_calorie_goal=daily_goal
        )
    
    session.add(db_user)
    session.commit()
    session.refresh(db_user)

    # 同時同步更新/建立今日的體重歷史紀錄，確保數據連動
    today = date.today()
    weight_statement = select(WeightHistory).where(
        WeightHistory.user_id == db_user.id,
        WeightHistory.recorded_at == today
    )
    today_weight = session.exec(weight_statement).first()
    if today_weight:
        today_weight.weight = db_user.weight
    else:
        today_weight = WeightHistory(
            user_id=db_user.id,
            weight=db_user.weight,
            recorded_at=today
        )
    session.add(today_weight)
    session.commit()

    return db_user
