// Store photos (Unfelt-branded edits, Dec 6 2026), generated with Higgsfield (GPT Image 2.6) and served from its CDN.
// next/image resizes and converts them to WebP/AVIF on Vercel, so the large originals never reach shoppers.
// To swap a photo: generate or upload a new one and replace its URL here.

const CDN = "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261205_";
const u = (id: string) => `${CDN}${id}.png`;
const CDN2 = "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_";
const v = (id: string) => `${CDN2}${id}.png`;

export const IMG = {
  heroWide: v("20261206_120135_f2e7e2a3-ffc4-4fc9-a766-f9e5ef764ff7"),
  heroTall: u("213122_60321f4b-d154-4e60-9b5d-061399b1b8c6"),
  pack3: v("20261206_120138_4773ad30-fb07-4c51-819a-ff0f84b5d997"),
  pack5: v("20261206_120137_fa380a65-8c2e-4fe5-ad33-abfc7cf89354"),
  pack8: v("20261206_120138_884eee74-2855-4927-bd75-5cce43499b34"),
  frontBlack: v("20261206_120137_79b6b6e5-6392-4818-92bd-72c0c915c852"),
  backBlack: v("20261206_120128_757c7a69-4268-467c-9be6-9c9469206a0b"),
  allBlack: v("20261206_120128_14e386ae-f6dd-4776-a8eb-d1518ad7e621"),
  sport4: u("213119_db1972be-31de-4b51-915e-9726efaf25d5"),
  sportNavy: u("213144_ce93a508-e99b-4142-8aef-c034fc08d7f2"),
  sportEveryday8: v("20261206_120134_4aff42a3-6afb-4c3c-af49-2a988ecd7f46"),
  socks6: v("20261206_120136_6117a533-4de8-4012-958e-f67bc5d3e267"),
  boxersSocks: v("20261206_120135_503d7c6c-b1c5-47ca-802a-6a94fc5d3d04"),
  washBag: u("213120_8a920af1-d2db-4517-aed9-0dc69cd22e65"),
  fabricStretch: u("213122_1dfd5809-1395-4d51-9f2c-c0abef27a4ff"),
  waistband: v("20261206_120144_0630a9be-b8ac-4838-8511-961a3a0468fc"),
  meshMacro: u("213122_8aa9b112-66dd-458b-898c-2b31a157a6e5"),
  lifeBedroom: v("20261206_120137_97ce0745-0be6-4266-8962-0083af0cc194"),
  lifeWork: v("20261206_120136_06c99d58-8b28-4ada-afa8-a1da71181f9b"),
  lifeGym: u("213148_8f87d2dc-e5ed-4b82-aed0-82cd8daa976b"),
  unboxing: v("20261206_120134_bcb32396-d961-4477-a2b0-2f665b6e1fbf"),
  drawer: v("20261206_120138_6b4c1c5c-31a1-41bc-b9c3-50fe31118e37"),
};

// Main product (AirMesh) gallery and banners, generated Dec 6 2026 from one master product shot.

export const AIR = {
  main: v("20261206_115852_422707ed-2e74-4210-a14c-893079eff9dc"),
  pack8: v("20261206_120117_bc5e0ff1-d702-492b-ac14-e8948ddab3a7"),
  free: v("20261206_120117_3ee58763-60f4-4bb8-826c-56b6b174e0e9"),
  clouds: v("20261206_120120_681e39c1-d743-4303-82b4-7c80ab4bbfc2"),
  breathe: v("20261206_120120_181cb977-0647-4738-8818-c4cfd1bfb553"),
  versus: v("20261206_120127_bba492a8-0a8c-43ac-82a4-c21fc2c0a555"),
  switching: v("20261206_115851_87bbc541-760e-4c77-b85e-e96d0588a7e0"),
  beforeAfter: v("20261206_120118_bfef9324-d752-4fe4-a103-bf8c989a4b6d"),
  support: v("20261206_120125_5b572aa4-7198-4338-becb-a732fe87c295"),
  shape: v("20261206_120126_3070a2a1-febc-4570-af82-dca4dee05c22"),
  moneyBack: v("20261206_120119_e3a36119-5316-43af-995a-9c23f0fd1166"),
  works: v("20261206_120128_c4ea1cc6-25a0-49df-bd0b-9714e763f5b9"),
  gift: v("20261206_120118_b55defab-4be8-4ca9-b05c-b53fa74612af"),
  lifestyle: v("20261206_120119_bcd84519-5fae-4f69-83ba-3d3c48966f3f"),
  guarantee: v("20261206_120120_e00e2046-331b-49a8-b8cc-fa4ebb40c3b2"),
  unbox: v("20261206_120126_78f50ad7-3b54-47fb-93b3-ed5d192c4fbc"),
  row5: v("20261206_120129_941cdb50-db6c-4062-ac38-81e9b74cc19a"),
  heroWide: v("20261206_120117_a2a0c18b-e0d9-4521-a77f-0c3fe6989611"),
  heroTall: v("20261206_120119_7da336c7-3c76-46a0-a124-34c874b597c6"),
  meshBanner: v("20261206_000144_b8457a6f-a6a7-4e76-bb39-00de8686c6ae"),
  bandBanner: v("20261206_120118_b1f0c4c4-7e7c-4020-8b99-af9614372196"),
};

/** Short AI-generated product demos (presenters are AI, not customers). Shown with an "AI-generated demo" label. */
export const UGC: { src: string; poster: string; title: string }[] = [
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_120725_4247a16d-c542-4dec-adfc-4c067e90f380.mp4", poster: "https://d2ol7oe51mr4n9.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/c02828a8-9b12-4a83-a8fd-3256b514c432.jpg", title: "The mesh, the fabric, the fit" },
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_120725_13483fee-1f1b-4a98-ac59-90d17e2a4d89.mp4", poster: "https://d2ol7oe51mr4n9.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/50f643ce-5f18-4f51-9b2d-0d4b9ce8693e.jpg", title: "The gift he'll actually wear" },
  { src: "https://d8j0ntlcm91z4.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/hf_20261206_120724_f7e564ea-1b43-4121-9c44-ba2684fef242.mp4", poster: "https://d2ol7oe51mr4n9.cloudfront.net/user_3MT1ckfBog6g6t8A3HsL1phxQvg/ba390de8-b1d6-460a-9dc0-52ae1e53ef2d.jpg", title: "This week's pack deals" },
];

/** Home page section images (Dec 6). */
export const HOME = {
  waistband: v("20261206_120127_f9eb61c4-996d-416e-9b90-8c2ec2bc61bb"),
  wash: v("20261206_120126_f0629d0a-e9fc-435d-9b89-159e6613db36"),
  mesh: v("20261206_120125_9460b89e-8016-4d12-a97b-93312c5a1e04"),
  gift: v("20261206_120127_27d05fe2-e2e1-4121-828a-4587dd564f01"),
};
