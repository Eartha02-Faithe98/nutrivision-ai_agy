class HealthCalculator:
    """健康數據計算類別"""

    @staticmethod
    def calculate_tdee(gender: str, weight: float, height: float, age: int, activity_level: float) -> int:
        """
        使用 Mifflin-St Jeor 公式計算 TDEE
        """
        if gender.lower() == "male":
            bmr = 10 * weight + 6.25 * height - 5 * age + 5
        else:
            bmr = 10 * weight + 6.25 * height - 5 * age - 161
        return int(bmr * activity_level)

    @staticmethod
    def calculate_daily_goal(tdee: int, weekly_loss_goal: float) -> int:
        """
        根據減重目標計算每日建議攝取熱量 (1kg 脂肪 = 7700 kcal)
        """
        deficit = (weekly_loss_goal * 7700) / 7
        target = int(tdee - deficit)
        # 設定一個合理的最小熱量限制，例如 1200 kcal，確保健康安全
        return max(target, 1200)
