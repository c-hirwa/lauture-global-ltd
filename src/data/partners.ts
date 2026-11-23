// Partner list, per "Third Partners list with descriptions V3" (updated 11.17.26).
// Partners not in that document were removed. Keep this file in sync with the latest list.
import kigaliMarriott from "../assets/kigali-marriott.webp";
import fourPoints from "../assets/sheraton.webp";
import zariaCourt from "../assets/zaria-court.webp";
import akiraHotel from "../assets/akira-hotel.webp";
import chateauLeMarara from "../assets/chateau-le-marara.webp";
import araucaria from "../assets/araucaria-residence.webp";
import bugeseraLodge from "../assets/partner-bugesera-lodge.webp";
import nyamunyonyi from "../assets/Nyamunyonyi.webp";
import nzizaSafaris from "../assets/partner-nziza-safaris.webp";
import untamedSafaris from "../assets/partner-untamed-safaris.webp";
import loveRwanda from "../assets/LoveRwanda.webp";
import greenEstate from "../assets/greenEstate.webp";
import funLife from "../assets/partner-funlife-properties.webp";
import oak from "../assets/oak.webp";

export interface Partner {
  name: string;
  category: string;
  /** Town/area and country, shown on the partner card. */
  location: string;
  description: string;
  /** Official website or page. Omit when the partner has none; the card then offers to book through us. */
  website?: string;
  image?: string;
}

export interface PartnerGroup {
  group: string;
  items: Partner[];
}

export const partnerGroups: PartnerGroup[] = [
  {
    group: "Hotels, Lodges & Resorts",
    items: [
      {
        name: "Kigali Marriott Hotel",
        category: "Hotel",
        location: "Kigali, Rwanda",
        description:
          "A landmark 5-star hotel in the heart of Kigali offering world-class hospitality, refined dining, and premium comfort for business and leisure travelers.",
        website: "https://www.marriott.com/en-us/hotels/kglmc-kigali-marriott-hotel/overview/",
        image: kigaliMarriott,
      },
      {
        name: "Four Points by Sheraton Kigali",
        category: "Hotel",
        location: "Kigali, Rwanda",
        description:
          "A contemporary hotel in Kigali blending comfort and style with reliable service, modern amenities, and a welcoming atmosphere for every traveler.",
        website: "https://www.marriott.com/en-us/hotels/kglfp-four-points-kigali/overview/",
        image: fourPoints,
      },
      {
        name: "Zaria Court Kigali, Tapestry Collection by Hilton",
        category: "Hotel",
        location: "Kigali, Rwanda",
        description:
          "A vibrant lifestyle hotel combining sport, culture, and hospitality — an energetic hub for travelers seeking a distinctly Rwandan experience.",
        website: "https://www.zariacourt.com/",
        image: zariaCourt,
      },
      {
        name: "Akira Hotel",
        category: "Hotel",
        location: "Kigali, Rwanda",
        description:
          "A modern boutique hotel in Kigali known for its warm service, contemporary design, and convenient access to the city's business districts.",
        website: "https://www.akirahotel.com/",
        image: akiraHotel,
      },
      {
        name: "Chateau Le Marara by Royal Retreat",
        category: "Lakeside Hotel",
        location: "Kibuye, Lake Kivu, Rwanda",
        description:
          "An elegant lakeside retreat on the shores of Lake Kivu offering panoramic views, refined interiors, and a serene escape into nature.",
        // The previous link (marara.rw) no longer exists; awaiting the current official link.
        image: chateauLeMarara,
      },
      {
        name: "Araucaria Residence & Musanto Hotel",
        category: "Hotel & Residence",
        location: "Gisenyi, Lake Kivu, Rwanda",
        description:
          "Comfortable, well-appointed accommodation in Gisenyi combining warm Rwandan hospitality with easy access to Lake Kivu's beaches, dining, and border crossings — a relaxed home-away-from-home base.",
        website: "https://araucariaresidence.com/",
        image: araucaria,
      },
      {
        name: "Bugesera Lodge",
        category: "Eco-Lodge",
        location: "Kanzenze, Bugesera District, Rwanda",
        description:
          "A charming eco-lodge in the peaceful Bugesera countryside, surrounded by lush gardens, lakes, marshlands and remarkable birdlife. Cozy bungalows, a family pavilion, safari tents, a restaurant and a serene atmosphere make it ideal for weekend escapes, nature lovers, birdwatchers, families and travelers seeking an authentic Rwandan experience.",
        website: "https://www.bugeseralodge.com/",
        image: bugeseraLodge,
      },
      {
        name: "Nyamunyonyi Lake Resort",
        category: "Lake Resort",
        location: "Uganda",
        description:
          "A tranquil lakeside resort in Uganda offering comfortable accommodation, scenic views, and a relaxing base for cross-border exploration and leisure.",
        website: "https://nyamunyonyiresort.com/",
        image: nyamunyonyi,
      },
    ],
  },
  {
    group: "Tours & Safaris",
    items: [
      {
        name: "Nziza Adventure Safaris",
        category: "Tour Operator",
        location: "Kigali, Rwanda",
        description:
          "A Rwanda-based tour operator showcasing the natural beauty, wildlife and landscapes of Rwanda and Uganda. Nziza specializes in gorilla and chimpanzee trekking, wildlife safaris, national park excursions and customized tours, with knowledgeable local guides and personalized experiences.",
        website: "https://www.nzizaadventures.com/",
        image: nzizaSafaris,
      },
      {
        name: "Untamed Adventure Safaris",
        category: "Tour Operator",
        location: "Kigali, Rwanda",
        description:
          "An independent Rwanda-based tour operator delivering authentic, personalized and unforgettable travel experiences for domestic and international visitors. It specializes in Rwanda's breathtaking landscapes, remarkable wildlife, rich cultural heritage and vibrant communities through carefully crafted, competitively priced tour packages.",
        website: "https://untamedadventuresafaris.com/",
        image: untamedSafaris,
      },
      {
        name: "Love Rwanda",
        category: "Tour Operator",
        location: "Rwanda",
        description:
          "A trusted tour operator crafting immersive Rwandan experiences — from gorilla trekking to cultural discovery journeys.",
        website: "https://www.facebook.com/Love4rwanda/",
        image: loveRwanda,
      },
    ],
  },
  {
    group: "Real Estate & Relocation",
    items: [
      {
        name: "Green Estate Rwanda",
        category: "Real Estate",
        location: "Rwanda",
        description:
          "A trusted real estate partner helping clients find secure, comfortable homes and investment properties across Rwanda.",
        website: "https://greenestate.rw/",
        image: greenEstate,
      },
      {
        name: "FunLife Properties",
        category: "Real Estate & Property Services",
        location: "Wood Avenue, Nairobi, Kenya",
        description:
          "A regional real estate partner in Nairobi providing access to property and investment opportunities in Kenya — supporting Lauture Global clients exploring relocation, accommodation, business, tourism and real estate investment across East Africa.",
        image: funLife,
      },
      {
        name: "The Oak Residences",
        category: "Real Estate",
        location: "Kenya",
        description:
          "A premium real estate partner in Kenya delivering elegant residential and investment properties for clients seeking quality homes in East Africa.",
        website: "https://oakgroup.co.ke/",
        image: oak,
      },
    ],
  },
];
