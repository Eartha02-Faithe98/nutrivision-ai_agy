import React, { useState } from 'react';
import { Calendar, Trash2, Plus, Utensils, Image as ImageIcon, Check } from 'lucide-react';
import { api } from '../services/api';

export default function MealLogs({ meals, onMealDeleted, onMealLogged }) {
  const [showManualForm, setShowManualForm] = useState(false);
  const [foodName, setFoodName] = useState('');
  const [calories, setCalories] = useState('');
  const [protein, setProtein] = useState('');
  const [fat, setFat] = useState('');
  const [carbs, setCarbs] = useState('');
  
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleManualSave = async (e) => {
    e.preventDefault();
    if (!foodName || !calories) {
      setError('請至少填寫食物名稱與卡路里。');
      return;
    }

    setSaving(true);
    setError('');
    try {
      await api.logMeal({
        food_name: foodName,
        calories: parseFloat(calories),
        protein: parseFloat(protein) || 0.0,
        fat: parseFloat(fat) || 0.0,
        carbs: parseFloat(carbs) || 0.0,
        image_url: null
      });
      // 成功後重置
      setFoodName('');
      setCalories('');
      setProtein('');
      setFat('');
      setCarbs('');
      setShowManualForm(false);
      onMealLogged();
    } catch (err) {
      setError(err.message || '儲存手動紀錄失敗');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (mealId) => {
    if (window.confirm('確定要刪除此筆飲食紀錄嗎？')) {
      try {
        await api.deleteMeal(mealId);
        onMealDeleted();
      } catch (err) {
        alert(err.message || '刪除紀錄失敗');
      }
    }
  };

  const formatTime = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleTimeString('zh-TW', { hour: '2-digit', minute: '2-digit' });
  };

  const formatDate = (dateStr) => {
    const d = new Date(dateStr);
    return d.toLocaleDateString('zh-TW', { month: 'short', day: 'numeric', weekday: 'short' });
  };

  // 將飲食按日期分群
  const mealsByDate = meals.reduce((groups, meal) => {
    const dateKey = new Date(meal.created_at).toDateString();
    if (!groups[dateKey]) {
      groups[dateKey] = [];
    }
    groups[dateKey].push(meal);
    return groups;
  }, {});

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
        <div className="space-y-1">
          <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
            <Calendar className="w-6 h-6 text-brand-green" />
            飲食日誌歷史
          </h2>
          <p className="text-slate-400 text-sm">
            在此查看您過往所有的飲食記錄。您也可以手動補記未拍照的餐點。
          </p>
        </div>

        <button
          onClick={() => setShowManualForm(!showManualForm)}
          className="py-2.5 px-4 bg-slate-800 hover:bg-slate-700 text-brand-green border border-slate-700 rounded-xl font-semibold flex items-center gap-2 transition-all self-start sm:self-center"
        >
          <Plus className="w-4 h-4" />
          {showManualForm ? '取消手動補記' : '手動補記飲食'}
        </button>
      </div>

      {/* Manual Entry Form */}
      {showManualForm && (
        <div className="glass-card rounded-2xl p-6 border border-brand-green/20 shadow-xl">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Utensils className="w-5 h-5 text-brand-green" />
            手動補記一餐
          </h3>
          <form onSubmit={handleManualSave} className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">餐點/食物名稱 *</label>
                <input
                  type="text"
                  required
                  placeholder="例如：御飯糰與無糖拿鐵"
                  value={foodName}
                  onChange={(e) => setFoodName(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3.5 text-white focus:outline-none focus:border-brand-green transition-all"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-300 mb-1">熱量 (kcal) *</label>
                <input
                  type="number"
                  required
                  placeholder="例如：350"
                  value={calories}
                  onChange={(e) => setCalories(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3.5 text-white focus:outline-none focus:border-brand-green transition-all"
                />
              </div>
            </div>

            <div className="grid grid-cols-3 gap-4 pt-1">
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">蛋白質 (g)</label>
                <input
                  type="number"
                  placeholder="克數"
                  value={protein}
                  onChange={(e) => setProtein(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-brand-green"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">脂肪 (g)</label>
                <input
                  type="number"
                  placeholder="克數"
                  value={fat}
                  onChange={(e) => setFat(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-brand-green"
                />
              </div>
              <div>
                <label className="block text-sm font-medium text-slate-400 mb-1">碳水化合物 (g)</label>
                <input
                  type="number"
                  placeholder="克數"
                  value={carbs}
                  onChange={(e) => setCarbs(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-brand-green"
                />
              </div>
            </div>

            {error && <div className="text-red-400 text-sm">{error}</div>}

            <div className="flex gap-3 justify-end pt-2">
              <button
                type="button"
                onClick={() => setShowManualForm(false)}
                className="py-2 px-4 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition-all text-sm"
              >
                取消
              </button>
              <button
                type="submit"
                disabled={saving}
                className="py-2 px-5 bg-brand-green hover:brightness-110 text-white rounded-xl font-bold flex items-center gap-1.5 transition-all text-sm"
              >
                {saving ? (
                  <span className="w-4 h-4 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
                ) : (
                  <>
                    <Check className="w-4 h-4" />
                    確認儲存
                  </>
                )}
              </button>
            </div>
          </form>
        </div>
      )}

      {/* Meals List */}
      {meals.length === 0 ? (
        <div className="glass-card rounded-2xl p-12 text-center text-slate-500">
          <Utensils className="w-12 h-12 mx-auto text-slate-600 mb-3" />
          <p className="font-semibold">尚無任何飲食紀錄</p>
          <p className="text-sm mt-1">今天吃的東西還沒記錄喔！快去首頁拍照或手動新增一餐吧。</p>
        </div>
      ) : (
        <div className="space-y-6">
          {Object.keys(mealsByDate).map((dateKey) => (
            <div key={dateKey} className="space-y-3">
              {/* Date Header */}
              <div className="flex items-center gap-2 text-slate-400 font-semibold px-1">
                <span className="text-slate-200">{formatDate(mealsByDate[dateKey][0].created_at)}</span>
                <span className="h-px bg-slate-800 flex-1"></span>
                <span className="text-xs bg-slate-900 px-2 py-0.5 rounded-full text-slate-500">
                  {mealsByDate[dateKey].length} 餐
                </span>
              </div>

              {/* Day Meals Cards */}
              <div className="space-y-3">
                {mealsByDate[dateKey].map((meal) => (
                  <div key={meal.id} className="glass-card rounded-2xl p-4 flex gap-4 items-center justify-between shadow-md">
                    <div className="flex items-center gap-4 flex-1">
                      {/* Image Thumbnail */}
                      <div className="w-16 h-16 rounded-xl overflow-hidden bg-slate-950 flex-shrink-0 border border-slate-800/80 flex items-center justify-center text-slate-600">
                        {meal.image_url ? (
                          <img 
                            src={api.getImageUrl(meal.image_url)} 
                            alt={meal.food_name} 
                            className="w-full h-full object-cover"
                          />
                        ) : (
                          <Utensils className="w-6 h-6 text-slate-600" />
                        )}
                      </div>

                      {/* Meal Details */}
                      <div className="space-y-1">
                        <div className="flex items-baseline gap-2">
                          <h4 className="font-bold text-white text-base">{meal.food_name}</h4>
                          <span className="text-slate-400 text-xs font-semibold">{formatTime(meal.created_at)}</span>
                        </div>
                        {/* Nutrition values summary */}
                        <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs font-semibold text-slate-400">
                          <span className="text-brand-orange">{meal.calories} kcal</span>
                          <span>•</span>
                          <span className="text-blue-400">蛋 {meal.protein}g</span>
                          <span>•</span>
                          <span className="text-yellow-500">脂 {meal.fat}g</span>
                          <span>•</span>
                          <span className="text-brand-green">碳 {meal.carbs}g</span>
                        </div>
                      </div>
                    </div>

                    {/* Delete button */}
                    <button
                      onClick={() => handleDelete(meal.id)}
                      className="p-2 rounded-xl text-slate-500 hover:bg-red-500/10 hover:text-red-400 transition-all flex-shrink-0"
                      title="刪除紀錄"
                    >
                      <Trash2 className="w-5 h-5" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
