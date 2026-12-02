import type { CarModel } from '../types'

// Model imagery is sourced from Subaru Canada galleries, except Legacy's external photo gallery.
export const carModels: CarModel[] = [
  {
    name: 'Forester',
    type: 'Универсальный кроссовер',
    image: 'https://www.subaru.ca/Content/7907/media/General/ImageLibrary/26FOR_LP_Front_Side_Motion_Wet_Road_CWP_SOA_K4_Medium.jpg',
    tag: 'Для города и гор',
  },
  {
    name: 'Outback',
    type: 'Комфорт на любой дороге',
    image: 'https://www.subaru.ca/Content/7907/media/General/ImageLibrary/26OBK_WP_Side_View_On_Plateau_GB_SOA_Medium.jpg',
    tag: 'Выбор путешественников',
  },
  {
    name: 'Crosstrek',
    type: 'Компактный характер',
    image: 'https://www.subaru.ca/Content/7907/media/General/ImageLibrary/26CRSS_LP_Rear_Shot_Open_Hatch_Hikers_PR_Medium.jpg',
    tag: 'Компактный SUV',
  },
  {
    name: 'WRX',
    type: 'Энергия спортивного вождения',
    image: 'https://www.subaru.ca/Content/7907/media/General/ImageLibrary/25WRX_tS_6MT_Racing_Down_Speedway_IR_SOA_Medium.jpg',
    tag: 'Спортивный седан',
  },
  {
    name: 'Legacy',
    type: 'Комфортный седан',
    image: 'https://gld-creative.s3.us-west-2.amazonaws.com/2025-subaru-legacy-design---feature-image-b8e4c467afcb-1920x1080.jpg',
    tag: 'Комфорт каждый день',
  },
]

export const heroImage = 'https://www.subaru.ca/Content/7907/media/General/ImageLibrary/26OBK_WP_Side_View_On_Plateau_GB_SOA_Medium.jpg'
