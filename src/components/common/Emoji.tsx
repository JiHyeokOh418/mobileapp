import { Image, type ImageStyle, type StyleProp } from 'react-native';

/**
 * 3D 아이콘 (Fluent Emoji 3D, assets/images/emoji).
 * 원본 256px 한 장을 크기에 맞춰 줄여 쓴다 (48 크기까지 선명). 새 아이콘은 파일을 넣고 여기에 한 줄 추가한다.
 */
const EMOJI = {
  alarm_clock: require('@/assets/images/emoji/alarm_clock.png'),
  artist_palette: require('@/assets/images/emoji/artist_palette.png'),
  backpack: require('@/assets/images/emoji/backpack.png'),
  bell: require('@/assets/images/emoji/bell.png'),
  bell_with_slash: require('@/assets/images/emoji/bell_with_slash.png'),
  blossom: require('@/assets/images/emoji/blossom.png'),
  books: require('@/assets/images/emoji/books.png'),
  bubbles: require('@/assets/images/emoji/bubbles.png'),
  bust_in_silhouette: require('@/assets/images/emoji/bust_in_silhouette.png'),
  camera: require('@/assets/images/emoji/camera.png'),
  chart_increasing: require('@/assets/images/emoji/chart_increasing.png'),
  check_mark_button: require('@/assets/images/emoji/check_mark_button.png'),
  check_mark_button_off: require('@/assets/images/emoji/check_mark_button_off.png'),
  clipboard: require('@/assets/images/emoji/clipboard.png'),
  cloud: require('@/assets/images/emoji/cloud.png'),
  cloud_with_lightning: require('@/assets/images/emoji/cloud_with_lightning.png'),
  cloud_with_lightning_and_rain: require('@/assets/images/emoji/cloud_with_lightning_and_rain.png'),
  cloud_with_rain: require('@/assets/images/emoji/cloud_with_rain.png'),
  cloud_with_snow: require('@/assets/images/emoji/cloud_with_snow.png'),
  coin: require('@/assets/images/emoji/coin.png'),
  cookie: require('@/assets/images/emoji/cookie.png'),
  couch_and_lamp: require('@/assets/images/emoji/couch_and_lamp.png'),
  couch_and_lamp_off: require('@/assets/images/emoji/couch_and_lamp_off.png'),
  crescent_moon: require('@/assets/images/emoji/crescent_moon.png'),
  cup_with_straw: require('@/assets/images/emoji/cup_with_straw.png'),
  door: require('@/assets/images/emoji/door.png'),
  droplet: require('@/assets/images/emoji/droplet.png'),
  envelope: require('@/assets/images/emoji/envelope.png'),
  fog: require('@/assets/images/emoji/fog.png'),
  footprints: require('@/assets/images/emoji/footprints.png'),
  gear: require('@/assets/images/emoji/gear.png'),
  globe_with_meridians: require('@/assets/images/emoji/globe_with_meridians.png'),
  glowing_star: require('@/assets/images/emoji/glowing_star.png'),
  headphone: require('@/assets/images/emoji/headphone.png'),
  high_voltage: require('@/assets/images/emoji/high_voltage.png'),
  hospital: require('@/assets/images/emoji/hospital.png'),
  house: require('@/assets/images/emoji/house.png'),
  house_off: require('@/assets/images/emoji/house_off.png'),
  hugging_face: require('@/assets/images/emoji/hugging_face.png'),
  information: require('@/assets/images/emoji/information.png'),
  light_bulb: require('@/assets/images/emoji/light_bulb.png'),
  locked: require('@/assets/images/emoji/locked.png'),
  locked_with_key: require('@/assets/images/emoji/locked_with_key.png'),
  magnifying_glass: require('@/assets/images/emoji/magnifying_glass.png'),
  megaphone: require('@/assets/images/emoji/megaphone.png'),
  mobile_phone: require('@/assets/images/emoji/mobile_phone.png'),
  money_bag: require('@/assets/images/emoji/money_bag.png'),
  musical_notes: require('@/assets/images/emoji/musical_notes.png'),
  notebook_with_decorative_cover: require('@/assets/images/emoji/notebook_with_decorative_cover.png'),
  open_book: require('@/assets/images/emoji/open_book.png'),
  page_facing_up: require('@/assets/images/emoji/page_facing_up.png'),
  pencil: require('@/assets/images/emoji/pencil.png'),
  pill: require('@/assets/images/emoji/pill.png'),
  point_coin: require('@/assets/images/emoji/point_coin.png'),
  rainbow: require('@/assets/images/emoji/rainbow.png'),
  red_heart: require('@/assets/images/emoji/red_heart.png'),
  red_question_mark: require('@/assets/images/emoji/red_question_mark.png'),
  see_no_evil_monkey: require('@/assets/images/emoji/see_no_evil_monkey.png'),
  seedling: require('@/assets/images/emoji/seedling.png'),
  shield: require('@/assets/images/emoji/shield.png'),
  shopping_bags: require('@/assets/images/emoji/shopping_bags.png'),
  slightly_smiling_face: require('@/assets/images/emoji/slightly_smiling_face.png'),
  smiling_face_with_smiling_eyes: require('@/assets/images/emoji/smiling_face_with_smiling_eyes.png'),
  snowflake: require('@/assets/images/emoji/snowflake.png'),
  snowman: require('@/assets/images/emoji/snowman.png'),
  soccer_ball: require('@/assets/images/emoji/soccer_ball.png'),
  sparkles: require('@/assets/images/emoji/sparkles.png'),
  speech_balloon: require('@/assets/images/emoji/speech_balloon.png'),
  speech_balloon_blue: require('@/assets/images/emoji/speech_balloon_blue.png'),
  speech_balloon_blue_off: require('@/assets/images/emoji/speech_balloon_blue_off.png'),
  spiral_calendar: require('@/assets/images/emoji/spiral_calendar.png'),
  spiral_calendar_off: require('@/assets/images/emoji/spiral_calendar_off.png'),
  star: require('@/assets/images/emoji/star.png'),
  sun: require('@/assets/images/emoji/sun.png'),
  sun_behind_cloud: require('@/assets/images/emoji/sun_behind_cloud.png'),
  sun_behind_large_cloud: require('@/assets/images/emoji/sun_behind_large_cloud.png'),
  sun_behind_rain_cloud: require('@/assets/images/emoji/sun_behind_rain_cloud.png'),
  sun_behind_small_cloud: require('@/assets/images/emoji/sun_behind_small_cloud.png'),
  sun_with_face: require('@/assets/images/emoji/sun_with_face.png'),
  sunrise: require('@/assets/images/emoji/sunrise.png'),
  teddy_bear: require('@/assets/images/emoji/teddy_bear.png'),
  thermometer: require('@/assets/images/emoji/thermometer.png'),
  tornado: require('@/assets/images/emoji/tornado.png'),
  umbrella_with_rain_drops: require('@/assets/images/emoji/umbrella_with_rain_drops.png'),
  wastebasket: require('@/assets/images/emoji/wastebasket.png'),
  waving_hand: require('@/assets/images/emoji/waving_hand.png'),
  wind_face: require('@/assets/images/emoji/wind_face.png'),
  wrapped_gift: require('@/assets/images/emoji/wrapped_gift.png'),
} as const;

export type EmojiName = keyof typeof EMOJI;

/** 이미지 소스만 필요할 때 (예: source 를 받는 기존 버튼). *_off 는 꺼진 상태용 회색 버전 */
export const emojiSource = (name: EmojiName) => EMOJI[name];

interface EmojiProps {
  name: EmojiName;
  size?: number;
  style?: StyleProp<ImageStyle>;
  /** 뜻이 있는 아이콘만 (꾸밈용이면 비워 두어 화면 읽기에서 건너뜀) */
  accessibilityLabel?: string;
}

/** 사용: <Emoji name="bell" size={24} /> — 이름을 틀리면 타입 오류로 바로 알려 준다 */
export default function Emoji({ name, size = 24, style, accessibilityLabel }: EmojiProps) {
  return (
    <Image
      source={EMOJI[name]}
      resizeMode="contain"
      style={[{ width: size, height: size }, style]}
      accessible={!!accessibilityLabel}
      accessibilityLabel={accessibilityLabel}
      accessibilityIgnoresInvertColors
    />
  );
}
