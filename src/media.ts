// Store photos (unbranded supplier product, Dec 6 2026 evening), generated with Higgsfield (GPT Image 2.6) and served from its CDN.
// next/image resizes and converts them to WebP/AVIF on Vercel, so the large originals never reach shoppers.
// To swap a photo: generate or upload a new one and replace its URL here.

const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261205_";
// On Shopify the same photos live in the store's Files (named uf-<first 8 characters of the id>.png), so Shopify's
// image service can resize them and serve WebP/AVIF. The Shopify build sets UF_SHOPIFY.
const SHOPIFY = process.env.UF_SHOPIFY === "1";
export const SHOPIFY_FILES = "https://cdn.shopify.com/s/files/1/0670/3271/1490/files/";
const sf = (id: string) => `${SHOPIFY_FILES}uf-${(id.match(/_([0-9a-f]{8})-/) ?? ["", id.slice(0, 8)])[1]}.png`;
/** A photo at a fixed width (used where srcset is not available, such as video posters). */
export const sized = (src: string, w: number) => (src.includes("cdn.shopify.com") ? `${src}?width=${w}` : src);
const u = (id: string) => (SHOPIFY ? sf(id) : `${CDN}${id}.png`);
const CDN2 = "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_";
const v = (id: string) => (SHOPIFY ? sf(id) : `${CDN2}${id}.png`);

export const IMG = {
  heroWide: v("20261219_221626_8ec36aa2-4558-4a35-8ed4-dbb8500559e2"),
  heroTall: u("213122_60321f4b-d154-4e60-9b5d-061399b1b8c6"),
  pack3: v("20261219_221626_f97a434b-1562-4b6d-b280-9ab0d3568c53"),
  pack5: v("20261219_221622_8d6b0e4d-e1c4-409e-ace6-d410123d58a6"),
  pack8: v("20261219_221626_329feec8-1760-4843-b742-057fef5ae1c7"),
  frontBlack: v("20261219_221622_36da8289-00ad-4a17-b29e-68646ae0164f"),
  backBlack: v("20261206_191457_f3c38a38-e626-425c-b974-ee5010542e21"),
  allBlack: v("20261219_221622_4f4570e9-7874-4544-ae92-864bb4b0b154"),
  sport4: u("213119_db1972be-31de-4b51-915e-9726efaf25d5"),
  sportNavy: u("213144_ce93a508-e99b-4142-8aef-c034fc08d7f2"),
  sportEveryday8: v("20261219_221625_cc03026b-2e23-4e10-bec6-c5005652f246"),
  socks6: v("20261206_191455_dd2dabb1-a314-4198-a377-828e74440b9b"),
  boxersSocks: v("20261219_221624_087aab4a-bf92-4ecf-831f-cc395f506327"),
  washBag: u("213120_8a920af1-d2db-4517-aed9-0dc69cd22e65"),
  fabricStretch: u("213122_1dfd5809-1395-4d51-9f2c-c0abef27a4ff"),
  waistband: v("20261219_221625_43906032-cb0e-473c-b786-8cae1c8d3e30"),
  meshMacro: u("213122_8aa9b112-66dd-458b-898c-2b31a157a6e5"),
  lifeBedroom: v("20261219_221624_08dc5ab3-98f3-4cb4-a220-8d1f8793cc34"),
  lifeWork: v("20261219_221623_efb617eb-a412-4686-a5f6-a0f823b867dd"),
  lifeGym: u("213148_8f87d2dc-e5ed-4b82-aed0-82cd8daa976b"),
  unboxing: v("20261219_221625_9e8a1847-3608-48b7-9246-aff6eed1ba69"),
  drawer: v("20261219_221655_665bc862-2c40-46e4-b9ae-66954630f16d"),
};

// Main product (AirMesh) gallery and banners, generated Dec 6 2026 from one master product shot.

export const AIR = {
  main: v("20261219_221035_06d57057-9250-4959-ac0c-c2321562bd13"),
  pack8: v("20261219_221223_a65386a5-71b3-4db0-8733-4b1cdc6a8c4c"),
  free: v("20261219_221221_8929ab34-2819-45b3-a969-a0a9c66560c2"),
  clouds: v("20261219_221223_19ad1771-e90e-49db-ae5a-568263724191"),
  breathe: v("20261219_221656_cfef30bd-d3bc-4d5e-8d85-603d2318d54c"),
  versus: v("20261219_221653_3e6b21b7-114d-4a01-980e-78ab25fe1a25"),
  switching: v("20261219_221652_e43353dd-ef06-466f-bc25-e4b280bb8a36"),
  beforeAfter: v("20261206_191507_8d0de6a5-ac82-49de-8328-464991149320"),
  support: v("20261219_221222_782f2203-ed2d-49b4-8009-d45804aa0002"),
  shape: v("20261219_221651_3715a08b-bbb3-48c6-9192-f26fe319ad9e"),
  moneyBack: v("20261219_221651_30e327b6-0cfb-492d-938c-3838ae51f3b9"),
  works: v("20261219_221653_b3850e18-4e54-4614-82a1-18cdd22c78c8"),
  gift: v("20261219_221222_2dd44baf-c5c2-4b78-af9a-2639bc13b397"),
  lifestyle: v("20261219_221221_8e70e17f-a784-44fb-8770-9e3e3250aa1a"),
  guarantee: v("20261219_221655_ebb32ba6-fe30-49db-9f89-56a8a0fb9bed"),
  unbox: v("20261219_221217_fac8ec25-33a1-42ac-b4fd-47769933821b"),
  row5: v("20261219_221224_4047451f-acb1-4cf7-b5e0-9c18c6c89679"),
  heroWide: v("20261219_221219_0d4c85b3-f017-4682-8664-38ff5e4dc6a5"),
  heroTall: v("20261219_221219_debe194c-e49f-4bf1-ad2a-03dbc6d6365e"),
  meshBanner: v("20261219_221652_ca9287c7-a611-4d95-af90-7d9ba7440b82"),
  bandBanner: v("20261219_221223_16a81811-42f7-497b-a6a5-ee247a891797"),
};

/** Short AI-generated product demos (presenters are AI, not customers). Shown with an "AI-generated demo" label. */
export const UGC: { src: string; poster: string; title: string }[] = [
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_191947_814b1273-2f5f-4812-9a21-df9cea708234.mp4", poster: v("20261206_191809_31e7c6e8-bb57-4173-90fd-73dc186c4e3d"), title: "The mesh, the fabric, the fit" },
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_191947_6cd368ed-0ea5-42ff-90bf-dd83eba8d253.mp4", poster: v("20261206_191808_c6e5b301-1d76-45e4-a9cf-390c68862b24"), title: "The gift he'll actually wear" },
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_191948_c2902437-a5bd-4373-924c-3158757e3db5.mp4", poster: v("20261206_191810_7499c99a-ba41-414f-907b-afd74215101f"), title: "This week's pack deals" },
];

/** Home page section images (Dec 6). */
export const HOME = {
  waistband: v("20261219_221654_7064ba4c-4405-4c4e-9219-28ca2ae8ba5d"),
  wash: v("20261219_221653_a870da7c-a06e-4384-8172-8acf80e39fb6"),
  mesh: v("20261206_191526_438f2cba-219a-46ba-abd4-b5659f5d9083"),
  gift: v("20261219_221654_6788f973-952e-435c-9efe-20e4511d1124"),
};
