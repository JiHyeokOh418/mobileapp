import type { MoodDTO, MoodTag } from "@/types/mood.type";

// 본문의 감정 표현으로 기분 배지를 정한다. (AI 분석이 아닌 단어 규칙)
const RULES: { tag: MoodTag, level: "good" | "bad", pattern: RegExp }[] = [
    { tag: "평온", level: "good", pattern: /평온|차분|편안|느긋|여유로|가벼워|상쾌|포근|맑은 날/g },
    { tag: "기쁨", level: "good", pattern: /기쁘|기뻤|기쁨|행복|즐거|즐겁|신났|신나|웃었|재밌|재미있|좋았|기분이 좋/g },
    { tag: "감사", level: "good", pattern: /감사|고마|고맙|덕분/g },
    { tag: "설렘", level: "good", pattern: /설레|설렘|설렜|두근|기대[돼되된]/g },
    { tag: "뿌듯함", level: "good", pattern: /뿌듯|대견|해냈|성취감|자랑스/g },
    { tag: "피곤", level: "bad", pattern: /피곤|지쳤|지친|지쳐|졸려|졸렸|설쳤|설쳐|힘들|힘든/g },
    { tag: "불안", level: "bad", pattern: /불안|걱정|초조|긴장|두려|무서/g },
    { tag: "우울", level: "bad", pattern: /우울|슬프|슬펐|슬퍼|눈물|속상|괴로|괴롭|울었|짜증|화가 [나났]|화났|억울/g },
    { tag: "외로움", level: "bad", pattern: /외로|외롭|쓸쓸/g },
    { tag: "무기력", level: "bad", pattern: /무기력|의욕이 없|하기 싫|귀찮/g },
]

// "안 좋았다", "즐겁지 않았다", "걱정 없이"처럼 부정한 표현은 세지 않는다
const NEGATION_BEFORE = /(^|\s)(안|못|별로|전혀)\s*$/
const NEGATION_AFTER = /^([^\s.,!?]{0,3}지[는도가]?\s*(않|못)|[이가은는도]?\s*(전혀\s*)?없)/

const isNegated = (content: string, start: number, end: number) =>
    NEGATION_BEFORE.test(content.slice(0, start)) || NEGATION_AFTER.test(content.slice(end))

// 가장 많이 나온 기분을 고르고, 개수가 같으면 뒤에 나온 기분을 고른다. 감정 표현이 없으면 null
export const inferMood = (content: string): MoodDTO | null => {
    let best: { tag: MoodTag, level: "good" | "bad", count: number, last: number } | null = null

    for (const { tag, level, pattern } of RULES) {
        const found = [...content.matchAll(pattern)]
            .filter((match) => !isNegated(content, match.index, match.index + match[0].length))
        if (!found.length) continue

        const count = found.length
        const last = found[count - 1].index
        if (!best || count > best.count || (count === best.count && last > best.last)) {
            best = { tag, level, count, last }
        }
    }

    return best && { score: best.level === "good" ? 4 : 2, level: best.level, tag: best.tag }
}
