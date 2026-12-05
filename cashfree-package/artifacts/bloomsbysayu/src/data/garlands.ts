import type { Product } from "./products";
import { img } from "./site";

type GarlandSpec = {
  id: string;
  name: string;
  size: "Big" | "Small";
  short: string;
  description: string;
  details?: string[];
};

// Each upload is deliberately its own listing, including group and repeat-design photos.
// The user specifically asked not to combine these photos into galleries.
const designs: GarlandSpec[] = [
  {
    id: "pink-lavender-hibiscus-garland-big",
    name: "Pink & Lavender Hibiscus Garland",
    size: "Big",
    short: "Magenta, blush-pink and lavender blooms with pearl detailing",
    description: "A colourful handmade garland featuring rich magenta, soft pink and pale lavender hibiscus-style flowers, green leaves and delicate pearl-style bead detailing. Finished with little floral tassels for a cheerful festive display.",
  },
  {
    id: "golden-yellow-chafa-garland-big",
    name: "Golden Yellow Chafa Garland",
    size: "Big",
    short: "Bright yellow chafa buds with gold-tone and pearl-style beads",
    description: "A vibrant handmade garland of yellow chafa-style flower buds, green accents and decorative gold-tone and pearl-style beads. A lasting floral touch for your mandir and festive celebrations.",
  },
  {
    id: "swami-yellow-chafa-garland-big",
    name: "Swami Yellow Chafa Garland",
    size: "Big",
    short: "Yellow chafa garland pictured on a devotional frame",
    description: "A beautiful yellow chafa-style garland with green accents and decorative bead detailing, shown on a devotional frame to demonstrate its display. Handmade from soft pipe cleaners for a lasting festive arrangement.",
    details: ["Photo shows the garland displayed on a framed portrait; this listing is for one garland"],
  },
  {
    id: "orange-yellow-hibiscus-garland-small",
    name: "Saffron Sunshine Hibiscus Garland",
    size: "Small",
    short: "Orange and yellow hibiscus-style flowers with green leaves",
    description: "A cheerful handmade garland combining bright orange and yellow hibiscus-style flowers, green leaves, pearl-style beads and little floral tassels. A warm, colourful addition to festive décor.",
  },
  {
    id: "ruby-red-hibiscus-garland-small",
    name: "Ruby Red Hibiscus Garland",
    size: "Small",
    short: "Deep red hibiscus-style flowers with delicate hanging tassels",
    description: "Rich red handmade hibiscus-style flowers with yellow floral centres, ribbon ties and pearl-style tassel detailing. The group photo shows several garlands; the listed price is for one garland.",
    details: ["Group display photo; ₹299 is for one garland, not the full group"],
  },
  {
    id: "red-yellow-white-floral-garland-big",
    name: "Red, Yellow & White Blossom Garland",
    size: "Big",
    short: "Red-and-white and yellow-and-white floral designs",
    description: "Handmade floral garlands with pearl-style centres and decorative bead tassels. This photo shows a red-and-white blossom design beside a yellow-and-white design. The price is for one garland, not both designs together.",
    details: ["Photo shows two colour designs; ₹599 is for one garland, not the pair"],
  },
  {
    id: "pink-white-tulip-garland-small",
    name: "Pink & White Tulip Garland",
    size: "Small",
    short: "Pink tulip-style buds with white blossoms and green accents",
    description: "A charming handmade garland featuring pink tulip-style buds, soft white blossoms, green accents and pink floral tassels. The display photo shows two garlands; each garland is priced separately.",
    details: ["Photo shows a pair for display; ₹299 is for one garland"],
  },
  {
    id: "burgundy-white-hibiscus-garland-big",
    name: "Burgundy & White Hibiscus Garland",
    size: "Big",
    short: "White hibiscus-style flowers with rich burgundy petal borders",
    description: "A striking handmade garland of white hibiscus-style flowers outlined in rich burgundy, accented with green leaves and burgundy floral tassels. A graceful keepsake for your festive floral décor.",
  },
  {
    id: "crimson-hibiscus-garland-small",
    name: "Crimson Hibiscus Garland",
    size: "Small",
    short: "Crimson flowers, yellow centres and green leaves",
    description: "A handmade crimson-red hibiscus-style garland with cheerful yellow centres, green leaves and delicate bead-and-flower tassels. Finished with ribbon ties for a festive display.",
  },
  {
    id: "blush-pink-hibiscus-garland-small",
    name: "Blush Pink Hibiscus Garland",
    size: "Small",
    short: "Soft blush-pink flowers with matching floral tassels",
    description: "A delicate handmade garland of blush-pink hibiscus-style blooms, green leaf accents and matching pink floral tassels. A soft, elegant floral detail for your mandir or festive setting.",
  },
  {
    id: "red-white-hibiscus-garland-small",
    name: "Red & White Hibiscus Garland",
    size: "Small",
    short: "Red and white flowers with green leaves and red tassels",
    description: "A classic handmade combination of red and white hibiscus-style flowers with green leaves, ribbon ties and red floral tassels. A lasting floral keepsake for celebrations and pooja décor.",
  },
  {
    id: "magenta-yellow-hibiscus-garland-small",
    name: "Magenta & Yellow Hibiscus Garland",
    size: "Small",
    short: "Vibrant magenta and sunny yellow flowers",
    description: "A bright handmade garland pairing magenta hibiscus-style flowers with sunny yellow blooms, green leaves and matching floral tassels. A joyful colour combination for your festive space.",
  },
  {
    id: "scarlet-white-hibiscus-garland-small",
    name: "Scarlet & White Hibiscus Garland",
    size: "Small",
    short: "A close-up of scarlet-red and white handmade blooms",
    description: "Scarlet-red and white hibiscus-style flowers shaped by hand from soft pipe cleaners, with delicate decorative floral centres. This close-up photo highlights the colour and texture of the garland.",
  },
  {
    id: "pink-white-red-yellow-garland-small",
    name: "Pink-White & Red-Yellow Hibiscus Garland",
    size: "Small",
    short: "Two festive colour designs shown together",
    description: "A display of two handmade hibiscus-style garland colour designs: pink with white and red with yellow. Each features decorative floral centres and little bead-and-flower tassels. The price is for one garland, not the complete display.",
    details: ["Photo shows two colour designs; ₹299 is for one garland, not the pair"],
  },
  {
    id: "pink-white-hibiscus-garland-small",
    name: "Pink & White Hibiscus Garland",
    size: "Small",
    short: "Pink, pale white and fuchsia blooms with pearl-style beads",
    description: "A pretty handmade garland featuring pink, pale white and fuchsia hibiscus-style flowers, green leaves and pearl-style bead strands. A cheerful keepsake for your mandir and festive celebrations.",
  },
  {
    id: "classic-red-hibiscus-garland-small",
    name: "Classic Red Hibiscus Garland",
    size: "Small",
    short: "Traditional red floral garland with yellow centres",
    description: "A traditional red hibiscus-style garland with yellow floral centres, green leaves and little red tassels. Carefully handmade from soft pipe cleaners for a lasting festive floral touch.",
  },
  {
    id: "scarlet-red-hibiscus-garland-small",
    name: "Scarlet Red Hibiscus Garland",
    size: "Small",
    short: "Scarlet-red blooms with ribbon ties and floral tassels",
    description: "A handmade scarlet-red hibiscus-style garland with green leaves, bright yellow centres, decorative bead strands and red floral tassels. A classic floral touch for your mandir and festive celebrations.",
  },
  {
    id: "red-yellow-hibiscus-garland-small",
    name: "Red & Yellow Hibiscus Garland",
    size: "Small",
    short: "Rich red and bright yellow flowers with red tassels",
    description: "A vibrant handmade garland alternating rich red and bright yellow hibiscus-style flowers, with green leaves, ribbon ties and red floral tassels. A colourful addition to your mandir and festive décor.",
  },
];

export const garlandProducts: Product[] = designs.map((design) => ({
  id: design.id,
  name: `${design.name} – ${design.size}`,
  price: design.size === "Big" ? 599 : 299,
  category: "festive-collection",
  image: img(`${design.id}-upright.webp`),
  short: design.short,
  description: design.description,
  details: [
    `Size: ${design.size}`,
    `Price: ₹${design.size === "Big" ? 599 : 299} for one garland`,
    "Handmade soft pipe-cleaner flowers",
    "Everlasting floral décor for festive displays",
    ...(design.details || []),
  ],
  isExample: false,
}));
