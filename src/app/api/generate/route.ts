import { NextRequest } from 'next/server';
import { LLMClient, Config, HeaderUtils } from 'coze-coding-dev-sdk';

// export const runtime = 'edge'; // 暂时注释掉 Edge Runtime

export async function POST(request: NextRequest) {
  try {
    const { destination, days } = await request.json();

    if (!destination || !days) {
      return new Response(
        JSON.stringify({ error: '请提供旅行地点和天数' }),
        { status: 400, headers: { 'Content-Type': 'application/json' } }
      );
    }

    const customHeaders = HeaderUtils.extractForwardHeaders(request.headers);
    const config = new Config();
    const client = new LLMClient(config, customHeaders);

    const systemPrompt = `你是一位专业的旅行顾问，擅长为旅行者制定详细、实用的旅行攻略。

你的回答应该包含两个部分，用"===行李建议==="分隔：

**第一部分：旅行攻略**
- 行程安排（按天规划，包含具体时间段）
- 必去景点（标注推荐游览时长和最佳时间）
- 美食推荐（包含招牌菜品和人均消费）
- 交通指南（如何到达、当地交通方式）
- 住宿建议（不同预算的选择）
- 实用贴士（注意事项、最佳拍照点等）

**第二部分：行李建议**
根据目的地的气候、文化和活动特点，提供详细的行李清单：
- 衣物（根据季节和活动推荐）
- 电子设备
- 洗漱用品
- 药品
- 其他必需品

请用温暖、友好的语气，像朋友分享经验一样。`;

    const userMessage = `我要去${destination}旅行，计划玩${days}天。请帮我制定一份详细的旅行攻略和行李建议。`;

    const messages = [
      { role: 'system' as const, content: systemPrompt },
      { role: 'user' as const, content: userMessage },
    ];

    const stream = client.stream(messages, {
      model: 'doubao-seed-1-8-251228',
      temperature: 0.8,
    });

    const encoder = new TextEncoder();
    const readableStream = new ReadableStream({
      async start(controller) {
        try {
          for await (const chunk of stream) {
            if (chunk.content) {
              const text = chunk.content.toString();
              controller.enqueue(encoder.encode(text));
            }
          }
          controller.close();
        } catch (error) {
          controller.error(error);
        }
      },
    });

    return new Response(readableStream, {
      headers: {
        'Content-Type': 'text/event-stream',
        'Cache-Control': 'no-cache',
        Connection: 'keep-alive',
      },
    });
  } catch (error) {
    console.error('生成攻略失败:', error);
    return new Response(
      JSON.stringify({ error: '生成攻略失败，请稍后重试' }),
      { status: 500, headers: { 'Content-Type': 'application/json' } }
    );
  }
}
