/** Shop-wide settings. */
export const SHOP = {
  name: "Tex Banner",
  legalName: "Sté Tex Banner",
  address: "38 Rue Ibn El Moatez, Borj Zouara, Bab Saadoune 1029 Tunis",
  // Same address split up, for the schema.org markup search engines read.
  street: "38 Rue Ibn El Moatez, Borj Zouara, Bab Saadoune",
  postalCode: "1029",
  locality: "Tunis",
  country: "TN",
  /** Opening hours in schema.org form, e.g. ["Mo-Fr 08:30-17:30", "Sa 08:30-13:00"].
   *  Left empty until confirmed: publishing wrong hours is worse than publishing none. */
  hours: [] as string[],
  phone: "71 576 701",
  mobile: "98 619 811",
  email: "ste.texbanner@gmail.com",
  facebook: "https://www.facebook.com/search/top?q=Ste%20TexBanner",
  /** WhatsApp on the mobile number (98 619 811), in the international form wa.me expects */
  whatsapp: "https://wa.me/21698619811",
  /** Opens the workshop address in Google Maps */
  maps: "https://www.google.com/maps/search/?api=1&query=" + encodeURIComponent("38 Rue Ibn El Moatez, Bab Saadoune, 1029 Tunis"),
  maxQuantityPerLine: 500,
};

export function appUrl() {
  return (process.env.APP_URL ?? "http://localhost:3000").replace(/\/$/, "");
}
