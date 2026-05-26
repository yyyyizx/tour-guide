'use client';

import { useState, useRef } from 'react';
import { Button } from '@/components/ui/button';
import { Input } from '@/components/ui/input';
import { Card, CardContent, CardHeader, CardTitle } from '@/components/ui/card';
import { Label } from '@/components/ui/label';
import { Loader2 } from 'lucide-react';

export default function Home() {
  const [destination, setDestination] = useState('');
  const [days, setDays] = useState('3');
  const [loading, setLoading] = useState(false);
  const [result, setResult] = useState('');
  const resultRef = useRef<HTMLDivElement>(null);

  const handleGenerate = async () => {
    if (!destination.trim() || !days) {
      alert('请填写旅行地点和天数');
      return;
    }

    setLoading(true);
    setResult('');

    try {
      const response = await fetch('/api/generate', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          destination: destination.trim(),
          days: parseInt(days),
        }),
      });

      if (!response.ok) {
        throw new Error('生成失败');
      }

      const reader = response.body?.getReader();
      const decoder = new TextDecoder();

      if (!reader) {
        throw new Error('无法读取响应');
      }

      let accumulatedText = '';

      while (true) {
        const { done, value } = await reader.read();
        if (done) break;

        const chunk = decoder.decode(value, { stream: true });
        accumulatedText += chunk;
        setResult(accumulatedText);

        // 自动滚动到底部
        if (resultRef.current) {
          resultRef.current.scrollTop = resultRef.current.scrollHeight;
        }
      }
    } catch (error) {
      console.error('生成失败:', error);
      alert('生成失败，请稍后重试');
    } finally {
      setLoading(false);
    }
  };

  const renderResult = () => {
    if (!result) return null;

    const parts = result.split('===行李建议===');
    const guide = parts[0] || '';
    const luggage = parts[1] || '';

    return (
      <div className="space-y-6">
        {guide && (
          <Card className="shadow-lg border-t-4 border-t-[#D35400]">
            <CardHeader>
              <CardTitle className="text-2xl text-[#2C3E50] flex items-center gap-2">
                <span className="text-3xl">🗺️</span>
                旅行攻略
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-lg max-w-none text-[#2C3E50] leading-relaxed whitespace-pre-wrap">
                {guide}
              </div>
            </CardContent>
          </Card>
        )}

        {luggage && (
          <Card className="shadow-lg border-t-4 border-t-[#E67E22]">
            <CardHeader>
              <CardTitle className="text-2xl text-[#2C3E50] flex items-center gap-2">
                <span className="text-3xl">🎒</span>
                行李建议
              </CardTitle>
            </CardHeader>
            <CardContent>
              <div className="prose prose-lg max-w-none text-[#2C3E50] leading-relaxed whitespace-pre-wrap">
                {luggage}
              </div>
            </CardContent>
          </Card>
        )}
      </div>
    );
  };

  return (
    <div className="min-h-screen bg-[#FFFBF0] py-12 px-4">
      <div className="max-w-5xl mx-auto">
        {/* 标题 */}
        <div className="text-center mb-12">
          <h1 className="text-5xl font-bold text-[#D35400] mb-4">
            ✈️ 旅行攻略生成器
          </h1>
          <p className="text-xl text-[#95A5A6]">
            输入目的地，让 AI 为你量身定制专属旅行计划
          </p>
        </div>

        {/* 输入区域 */}
        <Card className="mb-12 shadow-xl border-2 border-[#F5F0E6] bg-white">
          <CardHeader>
            <CardTitle className="text-2xl text-[#2C3E50]">
              规划你的旅程
            </CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6 mb-6">
              <div className="space-y-2">
                <Label
                  htmlFor="destination"
                  className="text-base font-semibold text-[#2C3E50]"
                >
                  旅行地点
                </Label>
                <Input
                  id="destination"
                  type="text"
                  placeholder="例如：巴黎、东京、三亚..."
                  value={destination}
                  onChange={(e) => setDestination(e.target.value)}
                  className="h-12 text-lg border-2 border-[#F5F0E6] focus:border-[#E67E22] focus:ring-[#E67E22] transition-colors"
                  disabled={loading}
                />
              </div>

              <div className="space-y-2">
                <Label
                  htmlFor="days"
                  className="text-base font-semibold text-[#2C3E50]"
                >
                  旅行天数
                </Label>
                <Input
                  id="days"
                  type="number"
                  min="1"
                  max="30"
                  value={days}
                  onChange={(e) => setDays(e.target.value)}
                  className="h-12 text-lg border-2 border-[#F5F0E6] focus:border-[#E67E22] focus:ring-[#E67E22] transition-colors"
                  disabled={loading}
                />
              </div>
            </div>

            <Button
              onClick={handleGenerate}
              disabled={loading || !destination.trim()}
              className="w-full h-14 text-xl font-semibold bg-[#E67E22] hover:bg-[#D35400] text-white shadow-lg transition-all duration-300 hover:scale-[1.02] active:scale-[0.98]"
            >
              {loading ? (
                <>
                  <Loader2 className="mr-2 h-6 w-6 animate-spin" />
                  正在生成攻略...
                </>
              ) : (
                <>🎯 生成旅行攻略</>
              )}
            </Button>
          </CardContent>
        </Card>

        {/* 结果展示区域 */}
        {result && (
          <div
            ref={resultRef}
            className="space-y-6 animate-in fade-in duration-500"
          >
            {renderResult()}
          </div>
        )}

        {/* 空状态提示 */}
        {!result && !loading && (
          <Card className="shadow-lg border-2 border-dashed border-[#F5F0E6] bg-white/50">
            <CardContent className="py-16 text-center">
              <div className="text-6xl mb-4">🌍</div>
              <p className="text-xl text-[#95A5A6]">
                在上方输入你的旅行目的地和天数，开始规划完美旅程
              </p>
            </CardContent>
          </Card>
        )}
      </div>
    </div>
  );
}
