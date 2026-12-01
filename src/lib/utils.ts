import { clsx, type ClassValue } from "clsx"
import { extendTailwindMerge } from "tailwind-merge"

/**
 * tailwind.config.js 에 추가한 커스텀 유틸리티를 tailwind-merge 에 알려준다.
 * 등록하지 않으면 `text-12`(글자 크기)를 글자색으로 오인해 `text-ink-sub` 와 합칠 때 지워버린다.
 */
const twMerge = extendTailwindMerge({
    extend: {
        classGroups: {
            "font-size": [{ text: ["10", "11", "12", "13", "14", "15", "16", "17", "18", "20", "22"] }],
            "shadow": [{ shadow: ["card", "tabbar", "sheet"] }],
        },
    },
})

export function cn(...inputs: ClassValue[]){
    return twMerge(clsx(inputs))
}
