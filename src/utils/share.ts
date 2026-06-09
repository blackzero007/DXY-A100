import type { GroupResult, MultiRoundResult } from '@/types';

export type ShareDataType = 'single' | 'multi';

interface ShareDataSingle {
  type: 'single';
  data: GroupResult;
}

interface ShareDataMulti {
  type: 'multi';
  data: MultiRoundResult;
}

export type ShareData = ShareDataSingle | ShareDataMulti;

function encodeBase64(str: string): string {
  const encoder = new TextEncoder();
  const bytes = encoder.encode(str);
  let binary = '';
  bytes.forEach((byte) => {
    binary += String.fromCharCode(byte);
  });
  return btoa(binary);
}

function decodeBase64(base64: string): string {
  const binary = atob(base64);
  const bytes = new Uint8Array(binary.length);
  for (let i = 0; i < binary.length; i++) {
    bytes[i] = binary.charCodeAt(i);
  }
  const decoder = new TextDecoder();
  return decoder.decode(bytes);
}

function isValidGroupResult(obj: unknown): obj is GroupResult {
  if (typeof obj !== 'object' || obj === null) return false;
  const item = obj as Record<string, unknown>;
  const hasValidGroups =
    Array.isArray(item.groups) &&
    item.groups.every(
      (group: unknown) =>
        Array.isArray(group) && group.every((name: unknown) => typeof name === 'string')
    );

  if (!hasValidGroups) return false;

  const hasValidGroupNames =
    item.groupNames === undefined ||
    (Array.isArray(item.groupNames) &&
      item.groupNames.every((name: unknown) => typeof name === 'string'));

  return (
    typeof item.id === 'string' &&
    typeof item.createdAt === 'string' &&
    typeof item.groupSize === 'number' &&
    typeof item.totalMembers === 'number' &&
    hasValidGroupNames
  );
}

function isValidMultiRoundResult(obj: unknown): obj is MultiRoundResult {
  if (typeof obj !== 'object' || obj === null) return false;
  const item = obj as Record<string, unknown>;
  return (
    typeof item.id === 'string' &&
    typeof item.createdAt === 'string' &&
    typeof item.groupSize === 'number' &&
    typeof item.totalMembers === 'number' &&
    typeof item.totalRounds === 'number' &&
    Array.isArray(item.rounds) &&
    item.rounds.every((round: unknown) => isValidGroupResult(round))
  );
}

export function encodeShareUrl(data: ShareData): string {
  const jsonStr = JSON.stringify(data);
  const encoded = encodeBase64(jsonStr);
  const url = new URL(window.location.href);
  url.searchParams.set('share', encoded);
  return url.toString();
}

export function decodeShareUrl(): ShareData | null {
  try {
    const params = new URLSearchParams(window.location.search);
    const shareParam = params.get('share');

    if (!shareParam) return null;

    const jsonStr = decodeBase64(shareParam);
    const parsed = JSON.parse(jsonStr);

    if (parsed.type === 'single' && isValidGroupResult(parsed.data)) {
      return { type: 'single', data: parsed.data as GroupResult };
    }

    if (parsed.type === 'multi' && isValidMultiRoundResult(parsed.data)) {
      return { type: 'multi', data: parsed.data as MultiRoundResult };
    }

    console.warn('分享数据格式无效');
    return null;
  } catch (error) {
    console.error('解析分享链接失败:', error);
    return null;
  }
}

export function clearShareParam(): void {
  const url = new URL(window.location.href);
  if (url.searchParams.has('share')) {
    url.searchParams.delete('share');
    window.history.replaceState({}, '', url.toString());
  }
}

export async function copyToClipboard(text: string): Promise<boolean> {
  try {
    await navigator.clipboard.writeText(text);
    return true;
  } catch {
    const textarea = document.createElement('textarea');
    textarea.value = text;
    textarea.style.position = 'fixed';
    textarea.style.left = '-9999px';
    document.body.appendChild(textarea);
    textarea.select();
    try {
      document.execCommand('copy');
      return true;
    } catch {
      return false;
    } finally {
      document.body.removeChild(textarea);
    }
  }
}
