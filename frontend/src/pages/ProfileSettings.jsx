import React, { useState, useEffect } from 'react';
import { User, Activity, Target, Save, CheckCircle } from 'lucide-react';
import { api } from '../services/api';

const ACTIVITY_OPTIONS = [
  { value: 1.2, label: '久坐 (幾乎不運動，辦公室工作)' },
  { value: 1.375, label: '輕度 (每週運動 1-3 天)' },
  { value: 1.55, label: '中度 (每週運動 3-5 天)' },
  { value: 1.725, label: '重度 (每週運動 6-7 天)' },
  { value: 1.9, label: '極重度 (高強度運動、運動員體能)' },
];

const LOSS_GOALS = [
  { value: 0.25, label: '維持/極輕微減重 (每週減 0.25 kg)' },
  { value: 0.5, label: '健康減重 (每週減 0.5 kg - 推薦)' },
  { value: 0.75, label: '積極減重 (每週減 0.75 kg)' },
  { value: 1.0, label: '強力減重 (每週減 1.0 kg)' },
];

export default function ProfileSettings({ user, onProfileUpdated }) {
  const [gender, setGender] = useState('female');
  const [age, setAge] = useState(28);
  const [height, setHeight] = useState(165);
  const [weight, setWeight] = useState(60);
  const [activityLevel, setActivityLevel] = useState(1.2);
  const [targetWeeklyLoss, setTargetWeeklyLoss] = useState(0.5);
  
  const [loading, setLoading] = useState(false);
  const [success, setSuccess] = useState(false);
  const [error, setError] = useState('');

  // 初始化載入現有使用者資料
  useEffect(() => {
    if (user) {
      setGender(user.gender);
      setAge(user.age);
      setHeight(user.height);
      setWeight(user.weight);
      setActivityLevel(user.activity_level);
      setTargetWeeklyLoss(user.target_weekly_loss);
    }
  }, [user]);

  const handleSubmit = async (e) => {
    e.preventDefault();
    setLoading(true);
    setError('');
    setSuccess(false);

    try {
      const data = await api.saveUser({
        gender,
        age: parseInt(age),
        height: parseFloat(height),
        weight: parseFloat(weight),
        activity_level: parseFloat(activityLevel),
        target_weekly_loss: parseFloat(targetWeeklyLoss)
      });
      onProfileUpdated(data);
      setSuccess(true);
      setTimeout(() => setSuccess(false), 3000);
    } catch (err) {
      setError(err.message || '儲存失敗，請重試。');
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="max-w-2xl mx-auto space-y-6">
      <div className="flex flex-col space-y-1">
        <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <User className="w-6 h-6 text-brand-green" />
          個人健康設定檔
        </h2>
        <p className="text-slate-400 text-sm">
          輸入您的生理數據與減重目標，系統會採用 Mifflin-St Jeor 公式為您規劃專屬的卡路里與三大營養素預算。
        </p>
      </div>

      <div className="glass-card rounded-2xl p-6 md:p-8 shadow-xl">
        <form onSubmit={handleSubmit} className="space-y-6">
          {/* 性別選擇 */}
          <div>
            <label className="block text-sm font-medium text-slate-300 mb-2">性別</label>
            <div className="grid grid-cols-2 gap-4">
              <button
                type="button"
                onClick={() => setGender('male')}
                className={`py-3 px-4 rounded-xl border font-medium flex items-center justify-center gap-2 transition-all ${
                  gender === 'male'
                    ? 'border-brand-green bg-brand-green/10 text-brand-green'
                    : 'border-slate-700 bg-slate-800/40 text-slate-400 hover:border-slate-600'
                }`}
              >
                🚹 男生
              </button>
              <button
                type="button"
                onClick={() => setGender('female')}
                className={`py-3 px-4 rounded-xl border font-medium flex items-center justify-center gap-2 transition-all ${
                  gender === 'female'
                    ? 'border-brand-green bg-brand-green/10 text-brand-green'
                    : 'border-slate-700 bg-slate-800/40 text-slate-400 hover:border-slate-600'
                }`}
              >
                🚺 女生
              </button>
            </div>
          </div>

          {/* 生理數據 */}
          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <div>
              <label htmlFor="age" className="block text-sm font-medium text-slate-300 mb-2">年齡 (歲)</label>
              <input
                id="age"
                type="number"
                min="1"
                max="120"
                required
                value={age}
                onChange={(e) => setAge(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all"
              />
            </div>
            <div>
              <label htmlFor="height" className="block text-sm font-medium text-slate-300 mb-2">身高 (cm)</label>
              <input
                id="height"
                type="number"
                step="0.1"
                min="50"
                max="250"
                required
                value={height}
                onChange={(e) => setHeight(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all"
              />
            </div>
            <div>
              <label htmlFor="weight" className="block text-sm font-medium text-slate-300 mb-2">目前體重 (kg)</label>
              <input
                id="weight"
                type="number"
                step="0.1"
                min="20"
                max="300"
                required
                value={weight}
                onChange={(e) => setWeight(e.target.value)}
                className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand-green focus:ring-1 focus:ring-brand-green transition-all"
              />
            </div>
          </div>

          {/* 活動量 */}
          <div>
            <label htmlFor="activity" className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-1.5">
              <Activity className="w-4 h-4 text-brand-green" />
              日常活動量
            </label>
            <select
              id="activity"
              value={activityLevel}
              onChange={(e) => setActivityLevel(parseFloat(e.target.value))}
              className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand-green transition-all"
            >
              {ACTIVITY_OPTIONS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-slate-900 text-slate-300">
                  {opt.label} (x{opt.value})
                </option>
              ))}
            </select>
          </div>

          {/* 減重目標 */}
          <div>
            <label htmlFor="target" className="block text-sm font-medium text-slate-300 mb-2 flex items-center gap-1.5">
              <Target className="w-4 h-4 text-brand-orange" />
              減重目標
            </label>
            <select
              id="target"
              value={targetWeeklyLoss}
              onChange={(e) => setTargetWeeklyLoss(parseFloat(e.target.value))}
              className="w-full bg-slate-900/60 border border-slate-700 rounded-xl py-3 px-4 text-white focus:outline-none focus:border-brand-orange transition-all"
            >
              {LOSS_GOALS.map((opt) => (
                <option key={opt.value} value={opt.value} className="bg-slate-900 text-slate-300">
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          {/* 提示訊息 */}
          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-4 rounded-xl text-sm">
              {error}
            </div>
          )}

          {success && (
            <div className="bg-brand-green/10 border border-brand-green/20 text-brand-green p-4 rounded-xl text-sm flex items-center gap-2">
              <CheckCircle className="w-5 h-5" />
              健康檔案已成功儲存！已重新生成您的 TDEE 目標熱量：
              <strong className="text-white underline">{user?.daily_calorie_goal} kcal</strong>
            </div>
          )}

          {/* 提交按鈕 */}
          <button
            type="submit"
            disabled={loading}
            className="w-full py-4 bg-gradient-to-r from-brand-green to-brand-green-dark text-white rounded-xl font-semibold shadow-lg hover:brightness-110 active:scale-[0.98] transition-all flex items-center justify-center gap-2 disabled:opacity-50 disabled:cursor-not-allowed"
          >
            {loading ? (
              <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
            ) : (
              <>
                <Save className="w-5 h-5" />
                儲存健康設定並計算熱量預算
              </>
            )}
          </button>
        </form>
      </div>

      {user && (
        <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
          <div className="glass-card rounded-2xl p-6 flex flex-col justify-between">
            <span className="text-slate-400 text-sm font-medium">您的估算 TDEE (每日總熱量消耗)</span>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-brand-green">
                {Math.round(user.daily_calorie_goal + (user.target_weekly_loss * 7700) / 7)}
              </span>
              <span className="text-slate-400 text-sm">kcal</span>
            </div>
            <p className="text-slate-400 text-xs mt-2">
              這是維持您目前體重所需的每日卡路里消耗量。
            </p>
          </div>
          <div className="glass-card rounded-2xl p-6 flex flex-col justify-between border-l-brand-orange border-l-2">
            <span className="text-slate-400 text-sm font-medium">每日建議目標熱量</span>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-3xl font-bold text-brand-orange">{user.daily_calorie_goal}</span>
              <span className="text-slate-400 text-sm">kcal</span>
            </div>
            <p className="text-slate-400 text-xs mt-2">
              依您設定的每週減去 {user.target_weekly_loss}kg，每日創造 {Math.round((user.target_weekly_loss * 7700) / 7)} kcal 的赤字。
            </p>
          </div>
        </div>
      )}
    </div>
  );
}
