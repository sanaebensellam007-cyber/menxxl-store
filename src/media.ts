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
  pack3: v("20261220_003458_74bb2b25-dc9a-4ba0-b5ec-01172527b36f"),
  pack5: v("20261219_223955_703d2ffd-e3da-43c9-95c9-cb0e7a975775"),
  pack8: v("20261220_003501_87bc9b50-f608-4646-9bcb-20c92b1ef660"),
  frontBlack: v("20261220_003504_1ebfd391-5a50-4279-a195-f3f770b21e62"),
  backBlack: v("20261206_191457_f3c38a38-e626-425c-b974-ee5010542e21"),
  allBlack: v("20261220_003459_0c372530-11f9-4763-bf86-354ece1b2fce"),
  sport4: u("213119_db1972be-31de-4b51-915e-9726efaf25d5"),
  sportNavy: u("213144_ce93a508-e99b-4142-8aef-c034fc08d7f2"),
  sportEveryday8: v("20261219_223954_8de6bb3a-45ae-49bd-8d5d-0017179179a3"),
  socks6: v("20261206_191455_dd2dabb1-a314-4198-a377-828e74440b9b"),
  boxersSocks: v("20261220_003502_ef9525f7-fe85-417c-a27d-0d5eccb9c5bd"),
  washBag: u("213120_8a920af1-d2db-4517-aed9-0dc69cd22e65"),
  fabricStretch: u("213122_1dfd5809-1395-4d51-9f2c-c0abef27a4ff"),
  waistband: v("20261220_003503_6725d372-8c52-4c5e-8094-3ada135fd3b6"),
  meshMacro: u("213122_8aa9b112-66dd-458b-898c-2b31a157a6e5"),
  lifeBedroom: v("20261220_003502_40ea6ad6-e06a-4f92-a0ac-7e84cdc5afe2"),
  lifeWork: v("20261219_223954_fd67dee7-f179-4556-a517-3b9e01111538"),
  lifeGym: u("213148_8f87d2dc-e5ed-4b82-aed0-82cd8daa976b"),
  unboxing: v("20261220_003458_a69ec972-e915-4e94-b4e0-4ce104d02b4f"),
  drawer: v("20261220_003503_a8fffb4d-ffa1-4d7f-a279-ff28c0c54d03"),
};

// Main product (AirMesh) gallery and banners, generated Dec 6 2026 from one master product shot.

export const AIR = {
  main: v("20261219_223729_654ef805-017a-42eb-88ac-0a566a350189"),
  pack8: v("20261219_223926_e179ff27-1cfb-46ab-877d-88434cfecf54"),
  free: v("20261219_223922_ace7da21-98f3-40cc-bfbe-044506ea465d"),
  clouds: v("20261219_223921_1ef25189-7de7-48d2-bbde-fbeb6c846a72"),
  breathe: v("20261220_003500_f3ed7e08-bbb3-4934-98dd-d9b8bb0c2cdd"),
  versus: v("20261220_003459_bff23a0b-4f1e-4005-8d69-13f22754737e"),
  switching: v("20261219_223729_c0316cf0-1665-4a63-a110-16e84949a0d7"),
  beforeAfter: v("20261206_191507_8d0de6a5-ac82-49de-8328-464991149320"),
  support: v("20261219_223922_4977e0e2-c44d-4fa6-9eac-1352067c8cbd"),
  shape: v("20261220_003500_bf10f114-8294-48e2-b8c6-f1de5e1f5309"),
  moneyBack: v("20261220_003508_7b370dde-9048-4cd7-b948-5d0a594eae2b"),
  works: v("20261220_003513_e1a696c5-f64a-42c4-a4a3-c66d59d62850"),
  gift: v("20261219_223926_df124dac-f163-4d31-b480-42ce6bfe9547"),
  lifestyle: v("20261219_223921_3d689fa8-95ec-4aa6-bfac-cd6ea4ff521d"),
  guarantee: v("20261220_003511_11e32318-8958-4ae7-9ae7-817bb0100898"),
  unbox: v("20261219_223923_1205ab31-c38d-4c68-a675-0426f08d29a3"),
  row5: v("20261219_223925_68d45f72-e86f-4b18-a15e-29ef15d6926c"),
  heroWide: v("20261220_003506_36192bce-293e-4a80-8742-a7c6aa2668c7"),
  heroTall: v("20261219_223924_8f11dc7e-dd76-4249-b5c7-228ee501363d"),
  meshBanner: v("20261220_003506_9dcb1371-2f64-45c0-a4da-04dae438ec3a"),
  bandBanner: v("20261220_003509_a40eff00-9e26-4520-a39c-63c23417e935"),
};

/** Short AI-generated product demos (presenters are AI, not customers). Shown with an "AI-generated demo" label. */
export const UGC: { src: string; poster: string; title: string }[] = [
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_191947_814b1273-2f5f-4812-9a21-df9cea708234.mp4", poster: v("20261206_191809_31e7c6e8-bb57-4173-90fd-73dc186c4e3d"), title: "The mesh, the fabric, the fit" },
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_191947_6cd368ed-0ea5-42ff-90bf-dd83eba8d253.mp4", poster: v("20261206_191808_c6e5b301-1d76-45e4-a9cf-390c68862b24"), title: "The gift he'll actually wear" },
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_191948_c2902437-a5bd-4373-924c-3158757e3db5.mp4", poster: v("20261206_191810_7499c99a-ba41-414f-907b-afd74215101f"), title: "The pack offers" },
];

/** Home page section images (Dec 6). */
export const HOME = {
  waistband: v("20261220_003511_fe0f8226-57e8-4a2d-9d79-2b4bcfdef2fb"),
  wash: v("20261220_003509_0d52ed78-45db-4315-98c4-772fd9e4c5fb"),
  mesh: v("20261206_191526_438f2cba-219a-46ba-abd4-b5659f5d9083"),
  gift: v("20261220_003510_0032860e-f358-444a-8fad-ca984368888b"),
};
