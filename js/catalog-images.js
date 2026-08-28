// Migrate only known built-in image paths. Saved fields and custom image choices
// remain user-owned; an image-only refresh must not reset the admin catalog.
const formerCatalogImages = new Map([
  [
    "eternite-ring",
    [
      "eternite-diamond-ring.jpg",
      "Éternité diamond ring in yellow gold on an ivory display",
    ],
  ],
  [
    "luna-pave",
    [
      "luna-pave-ring.jpg",
      "Luna pavé ring in yellow gold on a soft ivory display",
    ],
  ],
  [
    "maison-signet",
    ["maison-signet.jpg", "Maison No. 01 signet ring in yellow gold"],
  ],
  [
    "celeste-ring",
    ["celeste-ring.jpg", "Celeste diamond band on an ivory plinth"],
  ],
  [
    "aurelia-necklace",
    ["aurelia-necklace.jpg", "Fine Aurelia gold necklace on an ivory display"],
  ],
  [
    "solitaire-pendant",
    ["solitaire-pendant.jpg", "Solitaire pendant necklace on an ivory display"],
  ],
  [
    "tennis-bracelet",
    [
      "no-08-tennis-bracelet.jpg",
      "No. 08 gold bracelet on a white stone surface",
    ],
  ],
  [
    "celeste-earrings",
    [
      "celeste-earrings.jpg",
      "Celeste diamond earrings on a pale studio surface",
    ],
  ],
  [
    "eclat-cuff",
    [
      "eclat-cuff.jpg",
      "Éclat woven gold mesh bracelet on a pale ivory display",
    ],
  ],
  [
    "aurelia-drops",
    [
      "aurelia-drop-earrings.jpg",
      "Aurelia ribbed gold hoop earrings on an ivory display",
    ],
  ],
]);

function imageFilename(image) {
  const value = String(image || "");
  const filename = value.split("/").at(-1);
  return /\/assets\/images\//.test(value)
    ? filename
    : filename.replace(/-[\w-]{8}(?=\.[^.]+$)/, "");
}

export function refreshCatalogImages(saved, catalog) {
  const currentImages = new Map(
    catalog.map((product) => [imageFilename(product.image), product.image]),
  );
  const currentById = new Map(catalog.map((product) => [product.id, product]));
  return saved.map((product) => {
    if (!/^\/(?!\/)(?:[^?#]*\/)?assets\//.test(String(product.image || "")))
      return product;
    const filename = imageFilename(product.image);
    const base = currentById.get(product.id);
    const former = formerCatalogImages.get(product.id);
    if (base && former && filename === former[0]) {
      return {
        ...product,
        image: base.image,
        alt: product.alt === former[1] ? base.alt : product.alt,
      };
    }
    const image = currentImages.get(filename);
    return image ? { ...product, image } : product;
  });
}
