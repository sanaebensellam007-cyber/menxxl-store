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
  heroWide: v("20261206_191739_ddb644f3-3b5f-48d8-83c0-eac7b7a79d2b"),
  heroTall: u("213122_60321f4b-d154-4e60-9b5d-061399b1b8c6"),
  pack3: v("20261206_191739_8cdf3869-8a24-41a3-badb-5c628e829505"),
  pack5: v("20261206_191457_41ade495-93bf-4d65-9063-ab472f6557a3"),
  pack8: v("20261206_191739_803632ea-7e3c-49b6-bf87-777bc1125542"),
  frontBlack: v("20261206_191741_982ff702-4a14-4aa3-9b35-bf412ffd03fc"),
  backBlack: v("20261206_191457_f3c38a38-e626-425c-b974-ee5010542e21"),
  allBlack: v("20261206_191459_d81a5f3d-7444-4aae-910b-92465fd492f2"),
  sport4: u("213119_db1972be-31de-4b51-915e-9726efaf25d5"),
  sportNavy: u("213144_ce93a508-e99b-4142-8aef-c034fc08d7f2"),
  sportEveryday8: v("20261206_191456_bc28d9e7-f727-4112-9ca2-3e91244e587d"),
  socks6: v("20261206_191455_dd2dabb1-a314-4198-a377-828e74440b9b"),
  boxersSocks: v("20261206_191455_9d536523-18c3-4da0-8205-aee599d8eae9"),
  washBag: u("213120_8a920af1-d2db-4517-aed9-0dc69cd22e65"),
  fabricStretch: u("213122_1dfd5809-1395-4d51-9f2c-c0abef27a4ff"),
  waistband: v("20261206_191743_9405a9bf-82a9-4687-bb82-861f627c3021"),
  meshMacro: u("213122_8aa9b112-66dd-458b-898c-2b31a157a6e5"),
  lifeBedroom: v("20261206_191459_0ff7b9cd-45c0-4816-a796-111e931d680b"),
  lifeWork: v("20261206_191506_555df3fe-31cb-411a-a19c-9d44b43f9648"),
  lifeGym: u("213148_8f87d2dc-e5ed-4b82-aed0-82cd8daa976b"),
  unboxing: v("20261206_191507_3ab0c240-7d65-41b6-a914-63519df0557d"),
  drawer: v("20261206_191505_718f0b77-de28-4fd8-94c2-ccd4ce34801e"),
};

// Main product (AirMesh) gallery and banners, generated Dec 6 2026 from one master product shot.

export const AIR = {
  main: v("20261206_191210_790c56ce-61ce-4915-8c11-b6a0f2c99d24"),
  pack8: v("20261206_191740_5046167c-45fb-4697-93fe-af60293cda26"),
  free: v("20261206_191504_3e456e75-fdbb-4bbf-a664-9fa5d358657f"),
  clouds: v("20261206_191506_028d3c61-f7f4-4450-bf83-db3835559fa3"),
  breathe: v("20261206_191741_0a7199cb-d18c-4c9c-936e-55eaa12faa34"),
  versus: v("20261206_191507_b2cf9a12-72be-4a68-bb08-bae562dd0cfc"),
  switching: v("20261206_191508_39e1b1b8-169f-4738-97f7-175035dd0288"),
  beforeAfter: v("20261206_191507_8d0de6a5-ac82-49de-8328-464991149320"),
  support: v("20261206_191511_1779f2fc-942d-4d67-802e-4edf0960fe38"),
  shape: v("20261206_191505_f48f31f2-afc8-4aa2-b1c0-4bc5b3dbdb0b"),
  moneyBack: v("20261206_191519_64f57f58-a229-426b-947b-e11c1f18fa9c"),
  works: v("20261206_191520_2d02f326-4510-4089-9349-f51c97e50209"),
  gift: v("20261206_191517_c80e99fe-1d34-4c73-8a23-c086f381cbbb"),
  lifestyle: v("20261206_191519_a085e101-b0ce-46e8-a7d3-aeafda85bf18"),
  guarantee: v("20261206_191517_259ed6fb-bec3-4fd5-856d-a8f7f868c5d7"),
  unbox: v("20261206_191518_0867f648-ce01-480a-b08b-5fa96c32b60e"),
  row5: v("20261206_191738_0b612ca7-e2f3-4942-9551-8fadaf6547ce"),
  heroWide: v("20261206_191742_7a9f8f52-0fe3-4d8e-bfd5-ba4e873dceee"),
  heroTall: v("20261206_191742_69b3f487-a2b8-44d4-a0e1-20097589ea46"),
  meshBanner: v("20261206_191748_889390b4-68ab-4d9e-a0c6-c69988acb9d7"),
  bandBanner: v("20261206_191741_bb7e96ba-0fb7-4c5a-a4a5-101063f9ae9e"),
};

/** Short AI-generated product demos (presenters are AI, not customers). Shown with an "AI-generated demo" label. */
export const UGC: { src: string; poster: string; title: string }[] = [
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_191947_814b1273-2f5f-4812-9a21-df9cea708234.mp4", poster: v("20261206_191809_31e7c6e8-bb57-4173-90fd-73dc186c4e3d"), title: "The mesh, the fabric, the fit" },
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_191947_6cd368ed-0ea5-42ff-90bf-dd83eba8d253.mp4", poster: v("20261206_191808_c6e5b301-1d76-45e4-a9cf-390c68862b24"), title: "The gift he'll actually wear" },
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_191948_c2902437-a5bd-4373-924c-3158757e3db5.mp4", poster: v("20261206_191810_7499c99a-ba41-414f-907b-afd74215101f"), title: "This week's pack deals" },
];

/** Home page section images (Dec 6). */
export const HOME = {
  waistband: v("20261206_191753_74d74fe1-1c19-4d31-b7c6-fc035e0dc5d8"),
  wash: v("20261206_191525_b92cab66-f822-4343-acc6-7f645226a7db"),
  mesh: v("20261206_191526_438f2cba-219a-46ba-abd4-b5659f5d9083"),
  gift: v("20261206_191526_6d769c9d-d7b8-444c-85d1-2aab617bfab5"),
};
