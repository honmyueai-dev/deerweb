from datetime import date

from lunarcalendar import Converter, Solar, solarterm


SOLAR_TERM_NAMES = [
    '立春', '雨水', '驚蟄', '春分', '清明', '穀雨',
    '立夏', '小滿', '芒種', '夏至', '小暑', '大暑',
    '立秋', '處暑', '白露', '秋分', '寒露', '霜降',
    '立冬', '小雪', '大雪', '冬至', '小寒', '大寒',
]

LUNAR_MONTH_NAMES = [
    '正', '二', '三', '四', '五', '六', '七', '八', '九', '十', '十一', '十二',
]

LUNAR_DAY_NAMES = [
    '初一', '初二', '初三', '初四', '初五', '初六', '初七', '初八', '初九', '初十',
    '十一', '十二', '十三', '十四', '十五', '十六', '十七', '十八', '十九', '二十',
    '廿一', '廿二', '廿三', '廿四', '廿五', '廿六', '廿七', '廿八', '廿九', '三十',
]


def get_lunar_text(value: date) -> str:
    lunar = Converter.Solar2Lunar(Solar(value.year, value.month, value.day))
    leap_prefix = '閏' if lunar.isleap else ''
    month_text = LUNAR_MONTH_NAMES[lunar.month - 1]
    day_text = LUNAR_DAY_NAMES[lunar.day - 1]
    return f"{lunar.year}年{leap_prefix}{month_text}月{day_text}"


def get_solar_term_text(value: date) -> str:
    candidates = []
    for year in (value.year - 1, value.year, value.year + 1):
        for idx, term_name in enumerate(SOLAR_TERM_NAMES):
            term_date = solarterm.specified_solar_term(year, idx).date()
            if term_date <= value:
                candidates.append((term_date, term_name))

    if not candidates:
        return ''

    return max(candidates, key=lambda item: item[0])[1]


def get_calendar_info(value: date) -> dict:
    return {
        'lunar_date': get_lunar_text(value),
        'solar_term': get_solar_term_text(value),
    }
