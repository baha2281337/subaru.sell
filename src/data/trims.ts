import type { CarTrim } from '../types'

export const trimsByModel: Record<string, CarTrim[]> = {
  forester: [
    { name: 'Base', price: 29995, features: ['2.5 л SUBARU BOXER, полный привод Symmetrical AWD', 'EyeSight и мультимедийная система Subaru'] },
    { name: 'Premium', price: 31995, features: ['Экран мультимедиа 11,6″ и беспроводные Apple CarPlay / Android Auto', 'Панорамный люк, X-MODE и доступ без ключа'] },
    { name: 'Premium Hybrid', price: 34730, features: ['Гибридная силовая установка и увеличенный запас хода', 'Экран 11,6″, двухрежимный X-MODE'] },
    { name: 'Sport Hybrid', price: 37930, features: ['Гибридная силовая установка', 'Колеса 19″, цифровая приборная панель'] },
    { name: 'Wilderness', price: 39495, features: ['Дорожный просвет 9,3″ и настройки для бездорожья', 'Усиленный облик Wilderness и StarTex®'] },
    { name: 'Wilderness Hybrid', price: 40495, features: ['Гибридная силовая установка Wilderness', 'Дорожный просвет 9,3″ и увеличенный запас хода'] },
    { name: 'Limited', price: 37595, features: ['Кожаная отделка салона', 'Панорамный люк и расширенное оснащение комфорта'] },
    { name: 'Limited Hybrid', price: 38995, features: ['Гибридная силовая установка', 'Кожаная отделка, цифровая приборная панель'] },
    { name: 'Touring Hybrid', price: 41545, features: ['Гибридная силовая установка и максимальный уровень оснащения', 'Кожа, панорамный люк, цифровая приборная панель'] },
  ],
  outback: [
    { name: 'Base', price: 32995, features: ['2.5 л BOXER, AWD, клиренс 8,7″ и X-MODE', '12,1″ мультимедиа, обогрев передних сидений, рейлинги'], colors: ['Crystal Black Silica', 'Ice Silver Metallic', 'Magnetite Gray Metallic', 'Snowfall White Silica'] },
    { name: 'Premium', price: 34995, features: ['StarTex®, электропривод сиденья водителя и задние USB-порты', 'Доступны люк и мультимедиа с навигацией'], colors: ['Crystal Black Silica', 'Crimson Red Pearl', 'Daybreak Blue Pearl', 'Deep Emerald Green Pearl', 'Ice Silver Metallic', 'Magnetite Gray Metallic', 'River Rock Pearl', 'Snowfall White Silica'] },
    { name: 'Limited', price: 39995, features: ['Перфорированная кожа, Harman Kardon и люк', 'Память сиденья водителя, обогрев задних сидений и руля'], colors: ['Crystal Black Silica', 'Crimson Red Pearl', 'Daybreak Blue Pearl', 'Deep Emerald Green Pearl', 'Ice Silver Metallic', 'Magnetite Gray Metallic', 'River Rock Pearl', 'Snowfall White Silica'] },
    { name: 'Touring', price: 43495, features: ['Кожа Nappa, вентиляция передних сидений', 'Hands-Free Assist, круговой обзор и складывающиеся зеркала'], colors: ['Crystal Black Silica', 'Crimson Red Pearl', 'Daybreak Blue Pearl', 'Deep Emerald Green Pearl', 'Ice Silver Metallic', 'Magnetite Gray Metallic', 'River Rock Pearl', 'Snowfall White Silica'] },
    { name: 'Wilderness', price: 43995, features: ['Турбомотор 2.4 л, клиренс 9,5″ и внедорожная подвеска', 'Защита кузова, шины All-Terrain и медные акценты'], colors: ['Crystal Black Silica', 'Deep Emerald Green Pearl', 'Geyser Blue', 'Magnetite Gray Metallic', 'River Rock Pearl', 'Sand Dune Pearl', 'Snowfall White Silica'] },
    { name: 'Limited XT', price: 43595, features: ['Турбомотор 2.4 л и кожаная отделка', 'Люк, Harman Kardon, 19″ черные колеса'], colors: ['Crystal Black Silica', 'Crimson Red Pearl', 'Daybreak Blue Pearl', 'Deep Emerald Green Pearl', 'Ice Silver Metallic', 'Magnetite Gray Metallic', 'River Rock Pearl', 'Snowfall White Silica'] },
    { name: 'Touring XT', price: 46595, features: ['Турбомотор 2.4 л и кожа Nappa', 'Hands-Free Assist, круговой обзор и 19″ колеса'], colors: ['Crystal Black Silica', 'Crimson Red Pearl', 'Daybreak Blue Pearl', 'Deep Emerald Green Pearl', 'Ice Silver Metallic', 'Magnetite Gray Metallic', 'River Rock Pearl', 'Snowfall White Silica'] },
  ],
  crosstrek: [
    { name: 'Base', price: 26995, features: ['2.5 л BOXER, AWD и EyeSight', 'Клиренс 8,7″'] },
    { name: 'Premium', price: 27995, features: ['Мультимедиа 11,6″ и рейлинги на крыше', '17″ легкосплавные колеса'] },
    { name: 'Sport Hybrid', price: 33995, features: ['Гибридная силовая установка и полный привод', '18″ колеса и цифровая приборная панель'] },
    { name: 'Limited', price: 32995, features: ['Кожаная отделка салона', 'Мониторинг слепых зон и 18″ колеса'] },
    { name: 'Limited Hybrid', price: 35995, features: ['Гибридный привод и мультимедиа 11,6″ с навигацией', 'Аудиосистема Harman Kardon'] },
    { name: 'Wilderness', price: 33795, features: ['Клиренс 9,3″ и шины All-Terrain', 'Настройки для бездорожья и усиленная защита'] },
  ],
  wrx: [
    { name: 'Base', price: 32495, features: ['271 л.с., турбомотор 2.4 л и полный привод', '6-ступенчатая механика и спортивная подвеска'] },
    { name: 'Premium', price: 33995, features: ['Обогрев передних сидений и наружных зеркал', 'Противотуманные фары и задний спойлер'] },
    { name: 'Limited', price: 38995, features: ['Отделка Ultrasuede®/кожей и электропривод водительского сиденья', 'Навигация, Harman Kardon и люк'] },
    { name: 'GT', price: 44995, features: ['Вариатор Subaru Performance Transmission', 'Электронно-управляемые амортизаторы и режимы движения'] },
    { name: 'tS', price: 44995, features: ['Тормоза Brembo и настройки амортизаторов STI', 'Цифровая приборная панель 12,3″ и сиденья Recaro®'] },
  ],
  legacy: [
    { name: 'Base', price: 26810, features: ['182 л.с., 2.5 л BOXER и полный привод', 'Базовая мультимедиа с двумя 7″ экранами'], colors: ['Cosmic Blue Pearl', 'Crystal Black Silica', 'Crystal White Pearl', 'Ice Silver Metallic', 'Magnetite Gray Metallic'] },
    { name: 'Premium', price: 29110, features: ['11,6″ мультимедиа и подогрев передних сидений', 'Электропривод водительского сиденья'], colors: ['Cosmic Blue Pearl', 'Crimson Red Pearl', 'Crystal Black Silica', 'Crystal White Pearl', 'Ice Silver Metallic', 'Magnetite Gray Metallic'] },
    { name: 'Limited', price: 35920, features: ['Кожаная отделка и аудиосистема Harman Kardon', 'Подогрев задних сидений и люк'], colors: ['Cosmic Blue Pearl', 'Crimson Red Pearl', 'Crystal Black Silica', 'Crystal White Pearl', 'Ice Silver Metallic', 'Magnetite Gray Metallic'] },
    { name: 'Sport', price: 36410, features: ['Турбомотор 2.4 л, 260 л.с. и режим SI-DRIVE', 'Спортивная подвеска и двухцветная отделка салона'], colors: ['Cosmic Blue Pearl', 'Crystal Black Silica', 'Crystal White Pearl', 'Ice Silver Metallic', 'Magnetite Gray Metallic'] },
    { name: 'Touring XT', price: 40110, features: ['Турбомотор 2.4 л и кожа Nappa', 'Вентиляция передних сидений и передняя камера обзора'], colors: ['Cosmic Blue Pearl', 'Crimson Red Pearl', 'Crystal Black Silica', 'Crystal White Pearl', 'Ice Silver Metallic', 'Magnetite Gray Metallic'] },
  ],
}

// Subaru's official compare pages expose a dedicated Scene7 vehicle render for each trim.
const scene7TrimImage = (vehicleCode: string) => `https://s7d1.scene7.com/is/image/scomv2/${vehicleCode}_default_pass_scaled?$900wa$`
const officialTrimImages: Record<string, Record<string, string>> = {
  forester: {
    Base: 'VFB', Premium: 'VFD', 'Premium Hybrid': 'VFE', 'Sport Hybrid': 'VFG',
    Wilderness: 'VFH', 'Wilderness Hybrid': 'VFI', Limited: 'VFJ', 'Limited Hybrid': 'VFK', 'Touring Hybrid': 'VFM',
  },
  outback: {
    Base: 'VDB', Premium: 'VDD', Limited: 'VDF', Touring: 'VDG', Wilderness: 'VDI',
    'Limited XT': 'VDJ', 'Touring XT': 'VDL',
  },
  crosstrek: {
    Base: 'VRA', Premium: 'VRB', 'Sport Hybrid': 'VRE', Limited: 'VRF', 'Limited Hybrid': 'VRH', Wilderness: 'VRI',
  },
  wrx: { Base: 'TUA', Premium: 'TUC', Limited: 'TUE', GT: 'TUG', tS: 'TUH' },
  legacy: {
    Limited: 'https://s7d1.scene7.com/is/image/scomv2/MY25_LEG_gallery_ext_02?$1300w$',
    Sport: 'https://s7d1.scene7.com/is/image/scomv2/MY25_LEG_gallery_ext_06?$1300w$',
    'Touring XT': 'https://s7d1.scene7.com/is/image/scomv2/MY25_LEG_gallery_ext_01?$1300w$',
  },
}

for (const [modelSlug, trims] of Object.entries(trimsByModel)) {
  for (const trim of trims) {
    const image = officialTrimImages[modelSlug]?.[trim.name]
    if (image) trim.image = image.startsWith('https://') ? image : scene7TrimImage(image)
  }
}
