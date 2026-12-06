// Store photos, generated with Higgsfield (GPT Image 2.6) and served from its CDN.
// next/image resizes and converts them to WebP/AVIF on Vercel, so the large originals never reach shoppers.
// To swap a photo: generate or upload a new one and replace its URL here.

const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261205_";
const u = (id: string) => `${CDN}${id}.png`;

export const IMG = {
  heroWide: u("213120_81b7b328-d285-4a36-aba0-7d02f9a06a9d"),
  heroTall: u("213122_60321f4b-d154-4e60-9b5d-061399b1b8c6"),
  pack3: u("213121_a7d82e1d-262f-4a1c-897a-664b9b4096d6"),
  pack5: u("213122_057bdcde-74b3-43dd-8f45-dfb0a3c92077"),
  pack8: u("213123_86d9ec87-f28b-4b00-afb9-a3763563dbb1"),
  frontBlack: u("213121_d38d641f-99fe-4274-89c6-8e400aa6e661"),
  backBlack: u("213149_0808e162-2abf-4a6c-8648-990f62bced85"),
  allBlack: u("213148_c7cd03a2-4832-4525-9e2b-ccaf2fd97d85"),
  sport4: u("213119_db1972be-31de-4b51-915e-9726efaf25d5"),
  sportNavy: u("213144_ce93a508-e99b-4142-8aef-c034fc08d7f2"),
  sportEveryday8: u("213143_e9c6363e-fc54-4121-a2bf-35edf2c2486e"),
  socks6: u("213119_500a8302-33c4-4196-bd18-8f1c9d8873cb"),
  boxersSocks: u("213143_b67a2053-bd1d-4d8f-bed9-2781ddd34245"),
  washBag: u("213120_8a920af1-d2db-4517-aed9-0dc69cd22e65"),
  fabricStretch: u("213122_1dfd5809-1395-4d51-9f2c-c0abef27a4ff"),
  waistband: u("213120_7da4662d-417f-4aa9-96d2-854b7e5f2b74"),
  meshMacro: u("213122_8aa9b112-66dd-458b-898c-2b31a157a6e5"),
  lifeBedroom: u("213144_c4134b53-84de-4a2b-af75-9f7784c98cde"),
  lifeWork: u("213148_1a832aa9-0745-432e-87c1-88e6aa5688c5"),
  lifeGym: u("213148_8f87d2dc-e5ed-4b82-aed0-82cd8daa976b"),
  unboxing: u("213144_6f376c60-99bf-4326-b410-ee494ef5263c"),
  drawer: u("213143_ac072ec7-e30c-4435-a5e4-9f483c98fada"),
};

// Main product (AirMesh) gallery and banners, generated Dec 6 2026 from one master product shot.
const CDN2 = "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_";
const v = (id: string) => `${CDN2}${id}.png`;

export const AIR = {
  main: v("20261205_235547_d7428ffc-abdf-45fb-b5ce-e83cb40e461d"),
  pack8: v("20261206_000121_66796f2c-fc28-4b98-b524-5740fc501606"),
  free: v("20261206_000122_49ecb744-9a67-48b1-b4f4-b6e58af63b02"),
  clouds: v("20261206_000122_f40da2d4-c457-4553-b5b6-4aecedf47f05"),
  breathe: v("20261206_003558_bc21050f-0a37-41c4-89ba-62e36edd7b5f"),
  versus: v("20261206_003557_125086c1-f3f3-4158-945b-201b6aff9438"),
  switching: v("20261206_000124_9d3127f8-1011-478d-9b38-962bc3eb889d"),
  beforeAfter: v("20261206_000122_7804f6ea-4d7e-4fa0-96a3-ce3a362e1774"),
  support: v("20261206_000122_8089cd2f-2c4a-4dfd-ad0d-45e873f6a028"),
  shape: v("20261206_000121_89fd0323-b6cb-4538-bc36-75341dacb471"),
  moneyBack: v("20261206_003557_16cd7edd-d7fe-4509-9d63-27948b23a95e"),
  works: v("20261206_000123_05faed10-2a98-4266-815c-afd1615c5aad"),
  gift: v("20261206_000123_29437ae7-c71d-47a8-bb7d-479d4b918b3e"),
  lifestyle: v("20261206_000146_7e11bae5-caa1-40d5-ac80-b26fc975ae4a"),
  guarantee: v("20261206_000147_294b30e3-7f20-4ed3-8f3c-ed3cbddf8129"),
  unbox: v("20261206_000145_3a17b01c-7060-43f2-98b2-dd829ef6206d"),
  row5: v("20261206_000144_ac396915-ca62-4855-87c0-8d3a8c3ddaca"),
  heroWide: v("20261206_000145_abd50df4-53de-4f4a-8dc4-9c7763c12d44"),
  heroTall: v("20261206_000146_492c6254-f5b5-4723-822a-dd972c18d9c5"),
  meshBanner: v("20261206_000144_b8457a6f-a6a7-4e76-bb39-00de8686c6ae"),
  bandBanner: v("20261206_000145_dc14013d-6219-4360-adf7-612b5de9084c"),
};

/** Short AI-generated product demos (presenters are AI, not customers). Shown with an "AI-generated demo" label. */
export const UGC: { src: string; poster: string; title: string }[] = [
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_003228_6dc9009e-d76f-4343-aa2e-944af70f0686.mp4", poster: "https://d2ol7oe51mr4n9.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/6451ebfa-be09-4e4e-ae08-d46c1944ec16.jpg", title: "The mesh, the fabric, the fit" },
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_003228_91be454a-ddb5-42e3-8d20-0386de82ba45.mp4", poster: "https://d2ol7oe51mr4n9.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/49298f22-7821-4e4c-80ee-98fedc048c5f.jpg", title: "The gift he'll actually wear" },
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_003228_8c4fbc31-a93e-4133-9f00-5f779f662c52.mp4", poster: "https://d2ol7oe51mr4n9.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/23451766-0089-43f5-ba7e-0bd7e1f81fd7.jpg", title: "This week's pack deals" },
];

/** Home page section images (Dec 6). */
export const HOME = {
  waistband: v("20261206_004742_e69c01d7-9d6a-4d1a-a931-1c47d4b304a6"),
  wash: v("20261206_004559_3c0c805b-447d-4e87-8b14-1f262d944b36"),
  mesh: v("20261206_004559_e5911146-136a-4c3c-8c80-c254706c2312"),
  gift: v("20261206_004559_04cd3c61-6ef1-4bdc-968b-ca8b32f992fc"),
};
