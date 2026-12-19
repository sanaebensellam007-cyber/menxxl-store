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
  heroWide: v("20261219_223925_b05b1142-3d2c-4884-9d0c-9af9b5bb44e4"),
  heroTall: u("213122_60321f4b-d154-4e60-9b5d-061399b1b8c6"),
  pack3: v("20261219_225228_94e59cca-8efe-4f21-a58c-f382bc38df0e"),
  pack5: v("20261219_223955_703d2ffd-e3da-43c9-95c9-cb0e7a975775"),
  pack8: v("20261219_225226_e989e407-1d87-4505-9ccb-cbcb596d511a"),
  frontBlack: v("20261219_225230_557ee8d0-907d-4c0b-ab8f-f96c7526e184"),
  backBlack: v("20261206_191457_f3c38a38-e626-425c-b974-ee5010542e21"),
  allBlack: v("20261219_225229_f838c4b1-099a-4ad3-8afe-8ae8cfb676f7"),
  sport4: u("213119_db1972be-31de-4b51-915e-9726efaf25d5"),
  sportNavy: u("213144_ce93a508-e99b-4142-8aef-c034fc08d7f2"),
  sportEveryday8: v("20261219_223954_8de6bb3a-45ae-49bd-8d5d-0017179179a3"),
  socks6: v("20261206_191455_dd2dabb1-a314-4198-a377-828e74440b9b"),
  boxersSocks: v("20261219_225228_e7ad5b5f-1039-4813-be5e-73804decbf58"),
  washBag: u("213120_8a920af1-d2db-4517-aed9-0dc69cd22e65"),
  fabricStretch: u("213122_1dfd5809-1395-4d51-9f2c-c0abef27a4ff"),
  waistband: v("20261219_225231_5dbf993c-2d0c-4ccc-825e-8d99f3a0ff5f"),
  meshMacro: u("213122_8aa9b112-66dd-458b-898c-2b31a157a6e5"),
  lifeBedroom: v("20261219_225229_c3ea086d-49b8-4193-9c05-9eae0199daa2"),
  lifeWork: v("20261219_223954_fd67dee7-f179-4556-a517-3b9e01111538"),
  lifeGym: u("213148_8f87d2dc-e5ed-4b82-aed0-82cd8daa976b"),
  unboxing: v("20261219_225231_98f4b167-576e-4af6-ba62-cd51e16d7995"),
  drawer: v("20261219_225228_0ed421b0-eb5b-4dc7-990b-52d3c31b09ae"),
};

// Main product (AirMesh) gallery and banners, generated Dec 6 2026 from one master product shot.

export const AIR = {
  main: v("20261219_223729_654ef805-017a-42eb-88ac-0a566a350189"),
  pack8: v("20261219_223926_e179ff27-1cfb-46ab-877d-88434cfecf54"),
  free: v("20261219_223922_ace7da21-98f3-40cc-bfbe-044506ea465d"),
  clouds: v("20261219_223921_1ef25189-7de7-48d2-bbde-fbeb6c846a72"),
  breathe: v("20261219_225227_6e250379-66e8-4ef0-9a2b-9e6f2cfbaca8"),
  versus: v("20261219_225230_2d598653-63f1-4355-b04c-50ddbf1cc341"),
  switching: v("20261219_223729_c0316cf0-1665-4a63-a110-16e84949a0d7"),
  beforeAfter: v("20261206_191507_8d0de6a5-ac82-49de-8328-464991149320"),
  support: v("20261219_223922_4977e0e2-c44d-4fa6-9eac-1352067c8cbd"),
  shape: v("20261219_225230_19575b55-739a-442e-a457-d2f9ed379d91"),
  moneyBack: v("20261219_225255_5cf51d9f-5532-4075-8756-b34c8f009e91"),
  works: v("20261219_225255_c4b5ab46-7d4f-43c9-b16e-563d3a195d66"),
  gift: v("20261219_223926_df124dac-f163-4d31-b480-42ce6bfe9547"),
  lifestyle: v("20261219_223921_3d689fa8-95ec-4aa6-bfac-cd6ea4ff521d"),
  guarantee: v("20261219_225258_a634a239-7935-471a-9294-4b160029e84f"),
  unbox: v("20261219_223923_1205ab31-c38d-4c68-a675-0426f08d29a3"),
  row5: v("20261219_223925_68d45f72-e86f-4b18-a15e-29ef15d6926c"),
  heroWide: v("20261219_225256_726e9158-913c-4d56-b8d2-d1a9d9d9294f"),
  heroTall: v("20261219_223924_8f11dc7e-dd76-4249-b5c7-228ee501363d"),
  meshBanner: v("20261219_225259_3c557d63-a09f-441e-8800-87da90d92d91"),
  bandBanner: v("20261219_225258_1251cc1b-6b06-43f6-aa39-01652e97a321"),
};

/** Short AI-generated product demos (presenters are AI, not customers). Shown with an "AI-generated demo" label. */
export const UGC: { src: string; poster: string; title: string }[] = [
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_191947_814b1273-2f5f-4812-9a21-df9cea708234.mp4", poster: v("20261206_191809_31e7c6e8-bb57-4173-90fd-73dc186c4e3d"), title: "The mesh, the fabric, the fit" },
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_191947_6cd368ed-0ea5-42ff-90bf-dd83eba8d253.mp4", poster: v("20261206_191808_c6e5b301-1d76-45e4-a9cf-390c68862b24"), title: "The gift he'll actually wear" },
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_191948_c2902437-a5bd-4373-924c-3158757e3db5.mp4", poster: v("20261206_191810_7499c99a-ba41-414f-907b-afd74215101f"), title: "The pack offers" },
];

/** Home page section images (Dec 6). */
export const HOME = {
  waistband: v("20261219_225258_253c05f3-7cdf-4625-b697-68d008253f88"),
  wash: v("20261219_225256_b6566d13-779b-4ce9-b183-fce075de6ce6"),
  mesh: v("20261206_191526_438f2cba-219a-46ba-abd4-b5659f5d9083"),
  gift: v("20261219_225257_7f4b1df6-0d8b-437b-99ff-5656335f68b9"),
};
