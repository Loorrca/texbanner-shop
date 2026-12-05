import { GalleryEditor } from "@/components/admin/GalleryEditor";
import { getGallery } from "@/lib/site";

export const metadata = { title: "Galerie · Admin" };

export default async function AdminGallery() {
  const items = await getGallery();
  return (
    <div>
      <h1 className="text-2xl font-extrabold">Galerie</h1>
      <p className="mb-6 text-sm text-stone-500">Les photos de la page « Galerie » du site : réalisations, atelier, événements.</p>
      <GalleryEditor initial={items.map(({ image, captionFr, captionAr }) => ({ image, captionFr, captionAr }))} />
    </div>
  );
}
