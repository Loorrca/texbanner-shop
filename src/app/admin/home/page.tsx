import { HomeImagesEditor } from "@/components/admin/HomeImagesEditor";
import { HOME_IMAGES, getUploadedHomeImages, type HomeImageSlot } from "@/lib/site";

export const metadata = { title: "Page d'accueil · Admin" };

export default async function AdminHome() {
  const uploaded = await getUploadedHomeImages();
  const slots = (Object.keys(HOME_IMAGES) as HomeImageSlot[]).map((slot) => ({
    slot,
    label: HOME_IMAGES[slot].label,
    hint: HOME_IMAGES[slot].hint,
    fallback: HOME_IMAGES[slot].fallback,
    value: uploaded[slot],
  }));
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Page d&apos;accueil</h1>
      <p className="mb-6 text-sm text-stone-500">
        Les photos de la page d&apos;accueil. Les cartes « Nos produits » utilisent la photo de chaque catégorie (Catalogue → catégorie → Modifier).
      </p>
      <HomeImagesEditor slots={slots} />
    </div>
  );
}
