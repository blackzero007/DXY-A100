import type { GroupResult, MultiRoundResult } from '@/types';

const EMAILJS_SERVICE_ID = import.meta.env.VITE_EMAILJS_SERVICE_ID || '';
const EMAILJS_TEMPLATE_ID = import.meta.env.VITE_EMAILJS_TEMPLATE_ID || '';
const EMAILJS_PUBLIC_KEY = import.meta.env.VITE_EMAILJS_PUBLIC_KEY || '';

function getGroupName(result: GroupResult, groupIndex: number): string {
  if (result.groupNames?.[groupIndex]) {
    return result.groupNames[groupIndex];
  }
  return `第 ${groupIndex + 1} 组`;
}

export function isEmailConfigured(): boolean {
  return !!(EMAILJS_SERVICE_ID && EMAILJS_TEMPLATE_ID && EMAILJS_PUBLIC_KEY);
}

export function formatGroupResultToHtml(result: GroupResult): string {
  const groupsHtml = result.groups
    .map((group, groupIndex) => {
      const membersHtml = group
        .map((name) => `<span style="display:inline-block;padding:6px 14px;margin:4px;background:#ffffff;border-radius:20px;font-size:14px;color:#374151;box-shadow:0 1px 2px rgba(0,0,0,0.05);border:1px solid #f3f4f6;">${escapeHtml(name)}</span>`)
        .join('');
      return `
        <div style="background:linear-gradient(135deg,#FFF7ED 0%,#FFEDD5 100%);border-radius:12px;padding:16px;margin-bottom:12px;border:1px solid #FED7AA;">
          <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:12px;">
            <span style="font-weight:bold;color:#EA580C;font-size:14px;display:flex;align-items:center;gap:8px;">
              <span style="display:inline-flex;align-items:center;justify-content:center;width:24px;height:24px;background:#F97316;color:#ffffff;border-radius:50%;font-size:12px;font-weight:bold;">${groupIndex + 1}</span>
              ${escapeHtml(getGroupName(result, groupIndex))}
            </span>
            <span style="font-size:12px;color:#9CA3AF;">${group.length} 人</span>
          </div>
          <div style="line-height:2;">
            ${membersHtml}
          </div>
        </div>
      `;
    })
    .join('');

  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;background:linear-gradient(135deg,#FFF7ED 0%,#ffffff 50%,#FEF3C7 100%);padding:32px;min-height:400px;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 10px 40px rgba(249,115,22,0.15);">
        <div style="background:linear-gradient(135deg,#FB923C 0%,#F97316 100%);padding:32px;text-align:center;">
          <div style="font-size:48px;margin-bottom:12px;">🎲</div>
          <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:bold;">抽签分组结果</h1>
          <p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:14px;">
            共 ${result.groups.length} 组 · ${result.totalMembers} 人 · 每组 ${result.groupSize} 人
          </p>
        </div>
        <div style="padding:24px;">
          ${groupsHtml}
        </div>
        <div style="padding:20px 24px;border-top:1px solid #F3F4F6;text-align:center;">
          <p style="margin:0;font-size:12px;color:#9CA3AF;">
            生成时间：${formatDate(result.createdAt)}
          </p>
          <p style="margin:8px 0 0;font-size:11px;color:#D1D5DB;">
            🎲 抽签分组工具 · 让分组更有趣
          </p>
        </div>
      </div>
    </div>
  `;
}

export function formatMultiRoundResultToHtml(result: MultiRoundResult): string {
  const roundsHtml = result.rounds
    .map((round, roundIndex) => {
      const groupsHtml = round.groups
        .map((group, groupIndex) => {
          const membersHtml = group
            .map((name) => `<span style="display:inline-block;padding:6px 14px;margin:4px;background:#ffffff;border-radius:20px;font-size:14px;color:#374151;box-shadow:0 1px 2px rgba(0,0,0,0.05);border:1px solid #f3f4f6;">${escapeHtml(name)}</span>`)
            .join('');
          return `
            <div style="background:linear-gradient(135deg,#FAF5FF 0%,#FDF2F8 100%);border-radius:12px;padding:14px;margin-bottom:10px;border:1px solid #E9D5FF;">
              <div style="display:flex;justify-content:space-between;align-items:center;margin-bottom:10px;">
                <span style="font-weight:bold;color:#9333EA;font-size:13px;display:flex;align-items:center;gap:6px;">
                  <span style="display:inline-flex;align-items:center;justify-content:center;width:22px;height:22px;background:#A855F7;color:#ffffff;border-radius:50%;font-size:11px;font-weight:bold;">${groupIndex + 1}</span>
                  ${escapeHtml(getGroupName(round, groupIndex))}
                </span>
                <span style="font-size:11px;color:#9CA3AF;">${group.length} 人</span>
              </div>
              <div style="line-height:2;">
                ${membersHtml}
              </div>
            </div>
          `;
        })
        .join('');
      return `
        <div style="margin-bottom:24px;">
          <div style="display:flex;align-items:center;gap:10px;margin-bottom:12px;">
            <div style="width:32px;height:32px;background:linear-gradient(135deg,#A855F7,#EC4899);border-radius:10px;display:flex;align-items:center;justify-content:center;color:#ffffff;font-weight:bold;font-size:14px;">
              ${roundIndex + 1}
            </div>
            <h2 style="margin:0;font-size:16px;font-weight:bold;color:#1F2937;">第 ${roundIndex + 1} 轮</h2>
          </div>
          ${groupsHtml}
        </div>
      `;
    })
    .join('');

  return `
    <div style="font-family:-apple-system,BlinkMacSystemFont,'Segoe UI',Roboto,'Helvetica Neue',Arial,sans-serif;background:linear-gradient(135deg,#FAF5FF 0%,#ffffff 50%,#FDF2F8 100%);padding:32px;min-height:400px;">
      <div style="max-width:600px;margin:0 auto;background:#ffffff;border-radius:20px;overflow:hidden;box-shadow:0 10px 40px rgba(168,85,247,0.15);">
        <div style="background:linear-gradient(135deg,#A855F7 0%,#EC4899 100%);padding:32px;text-align:center;">
          <div style="font-size:48px;margin-bottom:12px;">🎲</div>
          <h1 style="margin:0;color:#ffffff;font-size:24px;font-weight:bold;">多轮抽签分组结果</h1>
          <p style="margin:8px 0 0;color:rgba(255,255,255,0.9);font-size:14px;">
            共 ${result.totalRounds} 轮 · ${result.totalMembers} 人 · 每轮 ${result.rounds[0]?.groups.length || 0} 组
          </p>
        </div>
        <div style="padding:24px;">
          ${roundsHtml}
        </div>
        <div style="padding:20px 24px;border-top:1px solid #F3F4F6;text-align:center;">
          <p style="margin:0;font-size:12px;color:#9CA3AF;">
            生成时间：${formatDate(result.createdAt)}
          </p>
          <p style="margin:8px 0 0;font-size:11px;color:#D1D5DB;">
            🎲 抽签分组工具 · 让分组更有趣
          </p>
        </div>
      </div>
    </div>
  `;
}

export async function sendEmail(
  toEmail: string,
  subject: string,
  htmlContent: string
): Promise<{ success: boolean; message: string }> {
  if (!isEmailConfigured()) {
    return {
      success: false,
      message: '邮件服务未配置，请先配置 EmailJS 环境变量',
    };
  }

  try {
    const response = await fetch(
      `https://api.emailjs.com/api/v1.0/email/send`,
      {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
        },
        body: JSON.stringify({
          service_id: EMAILJS_SERVICE_ID,
          template_id: EMAILJS_TEMPLATE_ID,
          user_id: EMAILJS_PUBLIC_KEY,
          template_params: {
            to_email: toEmail,
            subject: subject,
            html_content: htmlContent,
          },
        }),
      }
    );

    if (response.ok) {
      return { success: true, message: '邮件发送成功！' };
    } else {
      const errorText = await response.text();
      console.error('EmailJS error:', errorText);
      return { success: false, message: `邮件发送失败：${errorText || response.statusText}` };
    }
  } catch (error) {
    console.error('Send email error:', error);
    return {
      success: false,
      message: '邮件发送失败，请检查网络连接后重试',
    };
  }
}

export function generateEmailSubject(type: 'single' | 'multi'): string {
  const dateStr = new Date().toLocaleDateString('zh-CN');
  return type === 'single'
    ? `【抽签分组】分组结果 - ${dateStr}`
    : `【多轮抽签】分组结果 - ${dateStr}`;
}

function escapeHtml(text: string): string {
  const div = document.createElement('div');
  div.textContent = text;
  return div.innerHTML;
}

function formatDate(dateStr: string): string {
  try {
    return new Date(dateStr).toLocaleString('zh-CN', {
      year: 'numeric',
      month: '2-digit',
      day: '2-digit',
      hour: '2-digit',
      minute: '2-digit',
    });
  } catch {
    return dateStr;
  }
}
