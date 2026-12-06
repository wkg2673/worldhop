import type { Location } from '../types';

/**
 * Bundled demo locations.
 *
 * These are real 360° photographs from Wikimedia Commons. Each one is shown
 * with its author, licence and source in the app. Coordinates are the capture
 * locations from the Commons metadata (or the centre of the named place when
 * no precise coordinate was published).
 */
export const DEMO_LOCATIONS: Location[] = [
  {
    id: 'demo-tokyo',
    place: 'Shinjuku Station, East Exit',
    region: 'Tokyo',
    country: 'Japan',
    countryCode: 'JP',
    lat: 35.691864,
    lng: 139.701281,
    panorama: {
      src: '/panoramas/tokyo.jpg',
      author: 'nesnad',
      license: 'CC BY-SA 3.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:360_panorama_-_Japan_-_Shinjuku_Station_-_east_exit_-_Nov_1_2016.jpg',
      title: '360 panorama — Shinjuku Station east exit',
    },
  },
  {
    id: 'demo-nakhon-sawan',
    place: 'Nakhon Sawan riverside',
    region: 'Nakhon Sawan',
    country: 'Thailand',
    countryCode: 'TH',
    lat: 15.290722,
    lng: 100.066972,
    panorama: {
      src: '/panoramas/nakhon-sawan.jpg',
      author: 'kasidetma',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Mapillary_(kasidetma)_2026-10-07_04H29M40S000_(1096360219472953_at_SrC4d7pb50NUAQjHDcgxL8)_taken_with_Arashi_Vision_insta360_x3.jpg',
      title: 'Nakhon Sawan street 360°',
    },
  },
  {
    id: 'demo-cape-town',
    place: 'Cape Town city centre',
    region: 'Western Cape',
    country: 'South Africa',
    countryCode: 'ZA',
    lat: -33.927803,
    lng: 18.419444,
    panorama: {
      src: '/panoramas/cape-town.jpg',
      author: 'Discott',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:360_photograph_of_Zuma_Must_Fall_protests_in_Cape_Town.jpg',
      title: 'Cape Town 360° photograph',
    },
  },
  {
    id: 'demo-washington-dc',
    place: 'Downtown Washington',
    region: 'District of Columbia',
    country: 'United States',
    countryCode: 'US',
    lat: 38.916547,
    lng: -77.026061,
    panorama: {
      src: '/panoramas/washington-dc.jpg',
      author: 'Ted Eytan',
      license: 'CC BY-SA 2.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:2017.02.18_Equirectangular_DC_People_and_Places_3780_(32132214284).jpg',
      title: 'Equirectangular DC — People and Places',
    },
  },
  {
    id: 'demo-san-diego',
    place: 'San Diego coast',
    region: 'California',
    country: 'United States',
    countryCode: 'US',
    lat: 32.887768,
    lng: -117.228806,
    panorama: {
      src: '/panoramas/san-diego.jpg',
      author: 'Troy Sankey',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:San_Diego_Panorama_DSC_1985-DSC_1989.jpg',
      title: 'San Diego 360° panorama',
    },
  },
  {
    id: 'demo-minnesota',
    place: 'Pine Bend Bluffs, Mississippi River',
    region: 'Minnesota',
    country: 'United States',
    countryCode: 'US',
    lat: 44.789713,
    lng: -93.030348,
    panorama: {
      src: '/panoramas/minnesota.jpg',
      author: 'Tony Webster',
      license: 'CC BY 2.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Mississippi_River_Trail_-_Equirectangular_Panorama,_Minnesota_(Pine_Bend_Bluffs)_(27522421457).jpg',
      title: 'Mississippi River Trail at Pine Bend Bluffs',
    },
  },
  {
    id: 'demo-duisburg',
    place: 'Landschaftspark Duisburg-Nord',
    region: 'North Rhine-Westphalia',
    country: 'Germany',
    countryCode: 'DE',
    lat: 51.48177,
    lng: 6.781101,
    panorama: {
      src: '/panoramas/duisburg.jpg',
      author: 'DerMische',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Landschaftspark-Duisburg-Nord_Hochofen_Panorama.jpg',
      title: 'Landschaftspark Duisburg-Nord blast furnace panorama',
    },
  },
  {
    id: 'demo-cologne',
    place: 'Cologne Cathedral',
    region: 'North Rhine-Westphalia',
    country: 'Germany',
    countryCode: 'DE',
    lat: 50.9413,
    lng: 6.9583,
    panorama: {
      src: '/panoramas/cologne.jpg',
      author: 'Maximilian Schönherr',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Cologne_Cathedral_at_Night_–_360°_panorama_from_high_up_–_June_2021.jpg',
      title: 'Cologne Cathedral at night, 360° panorama',
    },
  },
  {
    id: 'demo-mexico-city',
    place: 'Alameda Central',
    region: 'Mexico City',
    country: 'Mexico',
    countryCode: 'MX',
    lat: 19.4352,
    lng: -99.1435,
    panorama: {
      src: '/panoramas/mexico-city.jpg',
      author: 'ProtoplasmaKid',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Panorama_esférico_de_la_Alameda_Central.jpg',
      title: 'Alameda Central spherical panorama',
    },
  },
  {
    id: 'demo-la-paz',
    place: 'La Paz waterfront',
    region: 'Baja California Sur',
    country: 'Mexico',
    countryCode: 'MX',
    lat: 24.1422,
    lng: -110.3128,
    panorama: {
      src: '/panoramas/la-paz.jpg',
      author: 'ProtoplasmaKid',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Panorama_esférico_360_de_la_ciudad_de_La_Paz,_Baja_California,_Sur.jpg',
      title: 'La Paz, Baja California Sur 360°',
    },
  },
  {
    id: 'demo-quebec',
    place: 'Limoilou, Quebec City',
    region: 'Quebec',
    country: 'Canada',
    countryCode: 'CA',
    lat: 46.8295,
    lng: -71.215,
    panorama: {
      src: '/panoramas/quebec-city.jpg',
      author: 'Wilfredo Rodríguez (Wilfredor)',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Spherical_panorama_of_a_snowbound_street_in_Limoilou.jpg',
      title: 'Snowbound street in Limoilou',
    },
  },
  {
    id: 'demo-ternopil',
    place: 'Ternopil street',
    region: 'Ternopil Oblast',
    country: 'Ukraine',
    countryCode: 'UA',
    lat: 49.5535,
    lng: 25.5948,
    panorama: {
      src: '/panoramas/ternopil.jpg',
      author: 'Vladimir Yaitskiy',
      license: 'CC BY-SA 3.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Тернопіль_-_Роздоріжжя_вулиць_Бродівської_та_Лукіяновича_(360_panorama)_-_panoramio.jpg',
      title: 'Ternopil street 360° panorama',
    },
  },
  {
    id: 'demo-fivebough',
    place: 'Fivebough Wetlands',
    region: 'New South Wales',
    country: 'Australia',
    countryCode: 'AU',
    lat: -34.534878,
    lng: 146.423214,
    panorama: {
      src: '/panoramas/fivebough.jpg',
      author: 'Bidgee',
      license: 'CC BY-SA 3.0 AU',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:360_degree_panorama_from_Wetlands_Walk_at_Fivebough_Wetlands.jpg',
      title: 'Fivebough Wetlands panorama',
    },
  },
  {
    id: 'demo-fynbos',
    place: 'Western Cape fynbos',
    region: 'Western Cape',
    country: 'South Africa',
    countryCode: 'ZA',
    lat: -32.931594,
    lng: 19.102067,
    panorama: {
      src: '/panoramas/fynbos.jpg',
      author: 'Discott',
      license: 'CC BY-SA 4.0',
      sourceUrl:
        'https://commons.wikimedia.org/wiki/File:Fynbos_18_months_after_fire_-_360_degree_photo.jpg',
      title: 'Fynbos 18 months after fire',
    },
  },
];
