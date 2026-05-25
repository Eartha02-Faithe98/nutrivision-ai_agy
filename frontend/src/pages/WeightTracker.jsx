import React, { useState } from 'react';
import { Scale, Plus, Trash2, TrendingDown, Info, Calendar } from 'lucide-react';
import { LineChart, Line, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer } from 'recharts';
import { api } from '../services/api';

export default function WeightTracker({ user, weightHistory, onWeightUpdated }) {
  const [weight, setWeight] = useState('');
  const [dateStr, setDateStr] = useState(new Date().toISOString().split('T')[0]);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState('');

  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!weight) return;

    setSaving(true);
    setError('');
    try {
      await api.addWeight(parseFloat(weight), dateStr);
      setWeight('');
      onWeightUpdated();
    } catch (err) {
      setError(err.message || '儲存體重失敗');
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async (id) => {
    if (window.confirm('確定要刪除這筆體重紀錄嗎？')) {
      try {
        await api.deleteWeight(id);
        onWeightUpdated();
      } catch (err) {
        alert(err.message || '刪除紀錄失敗');
      }
    }
  };

  // 計算 BMI
  const getBmiDetails = () => {
    if (!user || !user.weight || !user.height) return null;
    const heightInMeters = user.height / 100;
    const bmi = user.weight / (heightInMeters * heightInMeters);
    
    let status = '正常';
    let color = 'text-brand-green bg-brand-green/10 border-brand-green/20';
    
    if (bmi < 18.5) {
      status = '體重過輕';
      color = 'text-blue-400 bg-blue-500/10 border-blue-500/20';
    } else if (bmi >= 18.5 && bmi < 24) {
      status = '正常範圍';
      color = 'text-brand-green bg-brand-green/10 border-brand-green/20';
    } else if (bmi >= 24 && bmi < 27) {
      status = '過重';
      color = 'text-yellow-400 bg-yellow-500/10 border-yellow-500/20';
    } else {
      status = '肥胖';
      color = 'text-red-400 bg-red-500/10 border-red-500/20';
    }

    return {
      value: bmi.toFixed(1),
      status,
      color
    };
  };

  const bmiInfo = getBmiDetails();

  // 計算體重變化
  const getWeightLossProgress = () => {
    if (weightHistory.length < 2) return 0;
    const initial = weightHistory[0].weight;
    const current = weightHistory[weightHistory.length - 1].weight;
    const diff = current - initial;
    return diff;
  };

  const weightChange = getWeightLossProgress();

  // 格式化圖表數據
  const chartData = weightHistory.map(item => ({
    date: new Date(item.recorded_at).toLocaleDateString('zh-TW', { month: '2-digit', day: '2-digit' }),
    '體重 (kg)': item.weight,
  }));

  return (
    <div className="max-w-4xl mx-auto space-y-6">
      <div className="flex flex-col space-y-1">
        <h2 className="text-2xl font-bold tracking-tight text-white flex items-center gap-2">
          <Scale className="w-6 h-6 text-brand-green" />
          體重歷史與趨勢
        </h2>
        <p className="text-slate-400 text-sm">
          定期記錄體重能幫助您視覺化減重進度。系統將依據最新體重即時更新您的 BMI 與目標預算。
        </p>
      </div>

      {/* Stats Cards */}
      {user && (
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
          {/* Current Weight */}
          <div className="glass-card rounded-2xl p-6 flex flex-col justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">目前體重</span>
            <div className="mt-2 flex items-baseline gap-1">
              <span className="text-3xl font-black text-white">{user.weight}</span>
              <span className="text-slate-400 text-sm">kg</span>
            </div>
            <p className="text-slate-500 text-xs mt-2">目標每週減重 {user.target_weekly_loss} kg</p>
          </div>

          {/* BMI Info */}
          {bmiInfo && (
            <div className="glass-card rounded-2xl p-6 flex flex-col justify-between">
              <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">最新 BMI 指數</span>
              <div className="mt-2 flex items-baseline gap-2">
                <span className="text-3xl font-black text-white">{bmiInfo.value}</span>
                <span className={`px-2 py-0.5 text-xs font-bold rounded-md border ${bmiInfo.color}`}>
                  {bmiInfo.status}
                </span>
              </div>
              <p className="text-slate-500 text-xs mt-2 flex items-center gap-1">
                <Info className="w-3.5 h-3.5" /> 身高: {user.height} cm
              </p>
            </div>
          )}

          {/* Progress */}
          <div className="glass-card rounded-2xl p-6 flex flex-col justify-between">
            <span className="text-slate-400 text-xs font-semibold uppercase tracking-wider">累計體重變化</span>
            <div className="mt-2 flex items-baseline gap-1">
              <span className={`text-3xl font-black ${weightChange <= 0 ? 'text-brand-green' : 'text-red-400'}`}>
                {weightChange > 0 ? `+${weightChange.toFixed(1)}` : weightChange.toFixed(1)}
              </span>
              <span className="text-slate-400 text-sm">kg</span>
            </div>
            <p className="text-slate-500 text-xs mt-2 flex items-center gap-1">
              {weightChange <= 0 ? (
                <>
                  <TrendingDown className="w-4 h-4 text-brand-green" /> 繼續保持！赤字策略奏效。
                </>
              ) : (
                '注意維持每日卡路里赤字。'
              )}
            </p>
          </div>
        </div>
      )}

      {/* Add Weight and Line Chart */}
      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Record Weight Form */}
        <div className="glass-card rounded-2xl p-6 shadow-xl self-start">
          <h3 className="text-lg font-bold text-white mb-4 flex items-center gap-2">
            <Plus className="w-5 h-5 text-brand-green" />
            記錄今日體重
          </h3>
          <form onSubmit={handleSubmit} className="space-y-4">
            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5">體重 (kg)</label>
              <div className="relative">
                <input
                  type="number"
                  step="0.1"
                  min="20"
                  max="300"
                  required
                  placeholder="例如：59.5"
                  value={weight}
                  onChange={(e) => setWeight(e.target.value)}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl py-3 pl-4 pr-12 text-white focus:outline-none focus:border-brand-green transition-all font-bold text-lg"
                />
                <span className="absolute right-4 top-1/2 -translate-y-1/2 text-slate-400 font-bold">kg</span>
              </div>
            </div>

            <div>
              <label className="block text-sm font-medium text-slate-300 mb-1.5 flex items-center gap-1">
                <Calendar className="w-4 h-4 text-slate-500" /> 記錄日期
              </label>
              <input
                type="date"
                required
                value={dateStr}
                onChange={(e) => setDateStr(e.target.value)}
                className="w-full bg-slate-950 border border-slate-800 rounded-xl py-2 px-3 text-white focus:outline-none focus:border-brand-green transition-all"
              />
            </div>

            {error && <div className="text-red-400 text-sm">{error}</div>}

            <button
              type="submit"
              disabled={saving}
              className="w-full py-3 bg-brand-green hover:brightness-110 text-white rounded-xl font-bold shadow-lg shadow-brand-green/10 flex items-center justify-center gap-2 transition-all disabled:opacity-50"
            >
              {saving ? (
                <span className="w-5 h-5 border-2 border-white border-t-transparent rounded-full animate-spin"></span>
              ) : (
                '儲存紀錄'
              )}
            </button>
          </form>
        </div>

        {/* Trend Line Chart */}
        <div className="glass-card rounded-2xl p-6 lg:col-span-2 shadow-xl flex flex-col h-[320px] lg:h-auto min-h-[300px]">
          <h3 className="text-lg font-bold text-white mb-4">體重變化趨勢</h3>
          <div className="flex-1 w-full min-h-[220px]">
            {weightHistory.length === 0 ? (
              <div className="w-full h-full flex flex-col items-center justify-center text-slate-500">
                <p>尚無足夠的數據繪製趨勢圖</p>
                <p className="text-xs mt-1">請先填寫您的健康設定檔或記錄體重。</p>
              </div>
            ) : (
              <ResponsiveContainer width="100%" height="100%">
                <LineChart data={chartData} margin={{ top: 10, right: 10, left: -20, bottom: 0 }}>
                  <CartesianGrid strokeDasharray="3 3" stroke="rgba(255,255,255,0.05)" />
                  <XAxis dataKey="date" stroke="rgba(255,255,255,0.4)" fontSize={11} tickLine={false} />
                  <YAxis 
                    stroke="rgba(255,255,255,0.4)" 
                    fontSize={11} 
                    domain={['dataMin - 1', 'dataMax + 1']} 
                    tickLine={false}
                  />
                  <Tooltip 
                    contentStyle={{ 
                      backgroundColor: '#0f172a', 
                      borderColor: 'rgba(255,255,255,0.1)', 
                      borderRadius: '12px',
                      color: '#fff' 
                    }} 
                  />
                  <Line 
                    type="monotone" 
                    dataKey="體重 (kg)" 
                    stroke="#4CAF50" 
                    strokeWidth={3} 
                    dot={{ fill: '#4CAF50', strokeWidth: 2, r: 4 }} 
                    activeDot={{ r: 6, strokeWidth: 0 }}
                  />
                </LineChart>
              </ResponsiveContainer>
            )}
          </div>
        </div>
      </div>

      {/* History Log List Table */}
      <div className="glass-card rounded-2xl p-6 shadow-xl">
        <h3 className="text-lg font-bold text-white mb-4">歷史體重紀錄</h3>
        {weightHistory.length === 0 ? (
          <p className="text-slate-500 text-sm text-center py-4">無體重歷史紀錄</p>
        ) : (
          <div className="overflow-x-auto">
            <table className="w-full text-left border-collapse">
              <thead>
                <tr className="border-b border-slate-800 text-slate-400 text-xs font-semibold uppercase tracking-wider">
                  <th className="pb-3 pl-2">日期</th>
                  <th className="pb-3">體重</th>
                  <th className="pb-3 text-right pr-2">操作</th>
                </tr>
              </thead>
              <tbody className="divide-y divide-slate-800 text-sm">
                {weightHistory.slice().reverse().map((item) => (
                  <tr key={item.id} className="hover:bg-slate-800/30 transition-all">
                    <td className="py-3 pl-2 font-medium text-slate-300">
                      {new Date(item.recorded_at).toLocaleDateString('zh-TW', {
                        year: 'numeric',
                        month: 'long',
                        day: 'numeric',
                        weekday: 'short'
                      })}
                    </td>
                    <td className="py-3 font-bold text-white">{item.weight} kg</td>
                    <td className="py-3 text-right pr-2">
                      <button
                        onClick={() => handleDelete(item.id)}
                        className="p-1.5 text-slate-500 hover:text-red-400 transition-all rounded-lg"
                      >
                        <Trash2 className="w-4 h-4" />
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </div>
  );
}
