const { colors, fontFamily } = require('./src/theme/tokens');

/** @type {import('tailwindcss').Config} */
module.exports = {
  darkMode: 'class',
  content: [
      "./app/**/*.{js,jsx,ts,tsx}",
      "./components/**/*.{js,jsx,ts,tsx}",
      "./src/**/*.{js,jsx,ts,tsx}",
  ],
  presets: [require("nativewind/preset")],
  theme: {
    extend: {
      // bg-app, text-ink, text-ink-sub, border-line, bg-primary ...
      colors,
      // 커스텀 폰트는 fontWeight 대신 패밀리로 굵기를 지정한다 (Android 에서 font-bold 와 섞으면 폰트가 깨짐)
      fontFamily: {
        'noto': [fontFamily.regular],
        'noto-medium': [fontFamily.medium],
        'noto-bold': [fontFamily.bold],
        'sniglet': [fontFamily.sniglet],
      },
      // [크기, 줄 높이] (dp)
      fontSize: {
        '10': ['10px', '13px'],
        '11': ['11px', '14px'],
        '12': ['12px', '16px'],
        '13': ['13px', '18px'],
        '14': ['14px', '20px'],
        '15': ['15px', '22px'],
        '16': ['16px', '22px'],
        '17': ['17px', '24px'],
        '18': ['18px', '26px'],
        '20': ['20px', '28px'],
        '22': ['22px', '30px'],
      },
      borderRadius: {
        'card': '16px',
        'card-lg': '20px',
        'item': '14px',
        'button': '12px',
        'chip': '14px',
        'tile': '18px',
        'sheet': '24px',
      },
      // shadow-card / shadow-tabbar: iOS 그림자 + 같은 키의 Android elevation 이 함께 적용된다
      boxShadow: {
        'card': '0px 2px 8px rgba(27, 31, 42, 0.06)',
        'tabbar': '0px -2px 12px rgba(27, 31, 42, 0.06)',
        'sheet': '0px -4px 16px rgba(27, 31, 42, 0.08)',
      },
      elevation: {
        'card': '2',
        'tabbar': '8',
        'sheet': '12',
      },
    },
  },
  plugins: [],
}
