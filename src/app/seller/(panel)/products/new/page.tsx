import { PageHead } from "@/components/seller/bits";
import { ProductForm } from "@/components/seller/product-form";
import { requireShop } from "@/lib/seller";
import { formOptions } from "@/lib/seller-form";

export const metadata = { title: "Add product — Souq Auto Seller" };

export default async function NewProduct() {
  const [{ shop }, opts] = await Promise.all([requireShop("/seller/products/new"), formOptions()]);
  return (
    <main className="page flex flex-col gap-5">
      <PageHead back="/seller/products" title="Add product" sub="Saved as a draft until you send it for review" />
      <ProductForm
        shopId={shop.id}
        {...opts}
        verified={[]}
        initial={{
          name: "", sku: "", category: shop.categories[0] ?? "", subcategory: "", description: "",
          price: "", compareAt: "", install: "", stock: "", universal: false, images: [], vehicleIds: [],
        }}
      />
    </main>
  );
}
