import React, { useState, useEffect } from 'react';
import { X, Sparkles, Check, Edit2, AlertCircle } from 'lucide-react';
import { api } from '../services/api';

export default function MealDialog({ isOpen, onClose, uploadFile, onMealLogged }) {
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState('');
  
  // AI 原始辨識數據
  const [rawResult, setRawResult] = useState(null);
  
  // 使用者可修改的表單數值
  const [foodName, setFoodName] = useState('');
  const [portion, setPortion] = useState(1.0); // 份量倍數
  const [calories, setCalories] = useState(0);
  const [protein, setProtein] = useState(0);
  const [fat, setFat] = useState(0);
  const [carbs, setCarbs] = useState(0);
  const [imageUrl, setImageUrl] = useState('');

  const [saving, setSaving] = useState(false);

  // 當開啟 Dialog 且有上傳檔案時，發送辨識請求
  useEffect(() => {
    if (isOpen && uploadFile) {
      recognizeImage(uploadFile);
    } else {
      // 關閉時清空狀態
      setRawResult(null);
      setFoodName('');
      setPortion(1.0);
      setError('');
    }
  }, [isOpen, uploadFile]);

  // 當 portion (份量倍數) 或是 rawResult 改變時，重新等比例計算 Macros
  useEffect(() => {
    if (rawResult) {
      setCalories(Math.round(rawResult.calories * portion * 10) / 10);
      setProtein(Math.round(rawResult.protein * portion * 10) / 10);
      setFat(Math.round(rawResult.fat * portion * 10) / 10);
      setCarbs(Math.round(rawResult.carbs * portion * 10) / 10);
    }
  }, [portion, rawResult]);

  const recognizeImage = async (file) => {
    setLoading(true);
    setError('');
    try {
      const result = await api.recognizeMeal(file);
      setRawResult(result);
      setFoodName(result.food_name);
      setCalories(result.calories);
      setProtein(result.protein);
      setFat(result.fat);
      setCarbs(result.carbs);
      setImageUrl(result.image_url);
    } catch (err) {
      setError(err.message || 'AI 辨識服務暫時無法使用。');
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await api.logMeal({
        food_name: foodName,
        calories: parseFloat(calories),
        protein: parseFloat(protein),
        fat: parseFloat(fat),
        carbs: parseFloat(carbs),
        image_url: imageUrl
      });
      onMealLogged();
      onClose();
    } catch (err) {
      setError(err.message || '儲存飲食失敗');
    } finally {
      setSaving(false);
    }
  };

  if (!isOpen) return null;

  return (
    <div className="fixed inset-0 z-50 flex items-center justify-center p-4">
      {/* Backdrop */}
      <div className="absolute inset-0 bg-slate-950/80 backdrop-blur-md" onClick={onClose}></div>
      
      {/* Dialog Body */}
      <div className="relative w-full max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl overflow-hidden shadow-2xl z-10 flex flex-col max-h-[90vh]">
        {/* Header */}
        <div className="p-6 border-b border-slate-800 flex items-center justify-between bg-slate-900/50">
          <h3 className="text-lg font-bold text-white flex items-center gap-2">
            <Sparkles className="w-5 h-5 text-brand-green animate-pulse" />
            AI 飲食智慧分析
          </h3>
          <button onClick={onClose} className="p-1.5 rounded-full text-slate-400 hover:bg-slate-800 hover:text-white transition-all">
            <X className="w-5 h-5" />
          </button>
        </div>

        {/* Content */}
        <div className="flex-1 overflow-y-auto p-6 space-y-6">
          {loading && (
            <div className="space-y-6 py-8">
              {/* Skeleton loading animation */}
              <div className="flex flex-col md:flex-row gap-6 animate-pulse-soft">
                <div className="w-full md:w-1/2 aspect-square rounded-2xl bg-slate-800"></div>
                <div className="w-full md:w-1/2 space-y-4">
                  <div className="h-6 w-3/4 bg-slate-800 rounded-lg"></div>
                  <div className="h-4 w-1/2 bg-slate-800 rounded-lg"></div>
                  <div className="space-y-2 pt-4">
                    <div className="h-3 w-full bg-slate-800 rounded-lg"></div>
                    <div className="h-3 w-full bg-slate-800 rounded-lg"></div>
                    <div className="h-3 w-3/4 bg-slate-800 rounded-lg"></div>
                  </div>
                </div>
              </div>
              <div className="text-center text-slate-400 text-sm flex items-center justify-center gap-2">
                <span className="w-4 h-4 border-2 border-brand-green border-t-transparent rounded-full animate-spin"></span>
                NutriVision AI 正在精算照片中的營養成分，請稍候...
              </div>
            </div>
          )}

          {error && (
            <div className="bg-red-500/10 border border-red-500/20 text-red-400 p-6 rounded-2xl flex flex-col items-center text-center space-y-3">
              <AlertCircle className="w-10 h-10 text-red-500" />
              <div>
                <h4 className="font-bold text-white mb-1">辨識失敗</h4>
                <p className="text-sm text-slate-300">{error}</p>
              </div>
              <button 
                onClick={() => recognizeImage(uploadFile)}
                className="mt-2 py-2 px-4 bg-slate-800 hover:bg-slate-700 text-white text-sm font-semibold rounded-xl transition-all"
              >
                重新辨識
              </button>
            </div>
          )}

          {!loading && !error && rawResult && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {/* Food Image Preview */}
              <div className="relative rounded-2xl overflow-hidden aspect-square border border-slate-800 bg-slate-950">
                <img 
                  src={api.getImageUrl(imageUrl)} 
                  alt="Food Recognition Target" 
                  className="w-full h-full object-cover"
                />
                <div className="absolute top-3 left-3 px-3 py-1 bg-black/60 backdrop-blur-md rounded-full text-xs font-semibold text-slate-300">
                  AI 辨識信心度: <span className="text-brand-green">{rawResult.confidence || '高'}</span>
                </div>
              </div>

              {/* Nutrition Edit Form */}
              <div className="space-y-5">
                {/* Food Name */}
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1 flex items-center gap-1.5">
                    <Edit2 className="w-3.5 h-3.5 text-slate-500" /> 食物名稱
                  </label>
                  <input
                    type="text"
                    value={foodName}
                    onChange={(e) => setFoodName(e.target.value)}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2.5 px-3.5 text-white focus:outline-none focus:border-brand-green transition-all"
                  />
                </div>

                {/* Portion Adjuster */}
                <div>
                  <label className="block text-sm font-medium text-slate-400 mb-1.5">份量調整 (倍數)</label>
                  <div className="grid grid-cols-5 gap-2">
                    {[0.5, 1.0, 1.5, 2.0].map((val) => (
                      <button
                        key={val}
                        type="button"
                        onClick={() => setPortion(val)}
                        className={`py-2 text-sm font-semibold rounded-lg border transition-all ${
                          portion === val
                            ? 'border-brand-green bg-brand-green/10 text-brand-green'
                            : 'border-slate-800 bg-slate-950 text-slate-400 hover:border-slate-700'
                        }`}
                      >
                        {val}x
                      </button>
                    ))}
                    {/* 自訂份量輸入 */}
                    <input
                      type="number"
                      step="0.1"
                      min="0.1"
                      max="10"
                      value={portion}
                      onChange={(e) => setPortion(parseFloat(e.target.value) || 1.0)}
                      className="bg-slate-950 border border-slate-800 rounded-lg text-center text-sm font-semibold text-white focus:outline-none focus:border-brand-green"
                      placeholder="自訂"
                    />
                  </div>
                </div>

                {/* Calories Display */}
                <div className="p-4 bg-slate-950/60 border border-slate-800/80 rounded-xl flex justify-between items-center">
                  <div>
                    <span className="text-slate-400 text-xs font-semibold block uppercase tracking-wider">熱量預算計入</span>
                    <span className="text-2xl font-black text-brand-orange">{calories}</span>
                    <span className="text-slate-400 text-sm ml-1">kcal</span>
                  </div>
                  <span className="px-3 py-1 bg-brand-orange/10 rounded-full text-xs font-bold text-brand-orange">
                    {portion !== 1.0 ? `已乘份量 ${portion}x` : '原始估算量'}
                  </span>
                </div>

                {/* Macronutrients Progress bars */}
                <div className="space-y-3 pt-2">
                  <span className="text-xs font-bold text-slate-400 uppercase tracking-wider block">三大營養素</span>
                  
                  {/* Protein */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-300">🍗 蛋白質</span>
                      <span className="text-white">{protein} g</span>
                    </div>
                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-blue-500 rounded-full transition-all duration-300" style={{ width: `${Math.min((protein / (calories || 1)) * 400, 100)}%` }}></div>
                    </div>
                  </div>

                  {/* Fat */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-300">🥑 脂肪</span>
                      <span className="text-white">{fat} g</span>
                    </div>
                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-orange rounded-full transition-all duration-300" style={{ width: `${Math.min((fat / (calories || 1)) * 900, 100)}%` }}></div>
                    </div>
                  </div>

                  {/* Carbs */}
                  <div className="space-y-1">
                    <div className="flex justify-between text-xs font-semibold">
                      <span className="text-slate-300">🍞 碳水化合物</span>
                      <span className="text-white">{carbs} g</span>
                    </div>
                    <div className="w-full h-2 bg-slate-950 rounded-full overflow-hidden">
                      <div className="h-full bg-brand-green rounded-full transition-all duration-300" style={{ width: `${Math.min((carbs / (calories || 1)) * 400, 100)}%` }}></div>
                    </div>
                  </div>
                </div>
              </div>
            </div>
          )}
        </div>

        {/* Footer */}
        {!loading && !error && rawResult && (
          <div className="p-6 border-t border-slate-800 flex gap-3 bg-slate-900/50">
            <button
              onClick={onClose}
              className="flex-1 py-3 bg-slate-800 hover:bg-slate-700 text-slate-300 rounded-xl font-bold transition-all"
            >
              取消
            </button>
            <button
              onClick={handleSave}
              disabled={saving}
              className="flex-1 py-3 bg-brand-green hover:brightness-110 text-white rounded-xl font-bold shadow-lg shadow-brand-green/10 flex items-center justify-center gap-1.5 transition-all"
            >
              {saving ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                <>
                  <Check className="w-5 h-5" />
                  確認儲存紀錄
                </>
              )}
            </button>
          </div>
        )}
      </div>
    </div>
  );
}
