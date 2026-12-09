import { clsx, type ClassValue } from 'clsx';
import { extendTailwindMerge } from 'tailwind-merge';

/**
 * tailwind.config.js 에 추가한 커스텀 유틸리티를 tailwind-merge 에 알려준다.
 * 등록하지 않으면 `text-12`(글자 크기)를 글자색으로 오인해 `text-ink-sub` 와 합칠 때 지워버린다.
 */
const twMerge = extendTailwindMerge({
  extend: {
    classGroups: {
      'font-size': [{ text: ['10', '11', '12', '13', '14', '15', '16', '17', '18', '20', '22'] }],
      'shadow': [{ shadow: ['card', 'tabbar', 'sheet'] }],
    },
  },
});

export function cn(...inputs: ClassValue[]) {
  return twMerge(clsx(inputs));
}

/** 격자용 줄 나누기: columns 개씩 자르고 마지막 줄 빈칸은 null 로 채운다 */
export function toRows<T>(items: T[], columns: number): (T | null)[][] {
  const rows: (T | null)[][] = [];
  for (let i = 0; i < items.length; i += columns) {
    const row: (T | null)[] = items.slice(i, i + columns);
    while (row.length < columns) row.push(null);
    rows.push(row);
  }
  return rows;
}
