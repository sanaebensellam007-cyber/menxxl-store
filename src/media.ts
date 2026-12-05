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
