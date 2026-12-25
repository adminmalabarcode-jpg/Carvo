import { PageHead } from "@/components/seller/bits";
import { ProductForm } from "@/components/seller/product-form";
import { requireShop } from "@/lib/seller";
import { formOptions } from "@/lib/seller-form";

export const metadata = { title: "Add product — Souq Auto Seller" };

export default async function NewProduct() {
  const [{ shop, commission }, opts] = await Promise.all([requireShop("/seller/products/new"), formOptions()]);
  return (
    <main className="page flex flex-col gap-5">
      <PageHead back="/seller/products" title="Add product" sub="We check it before customers see it" />
      <ProductForm
        shopId={shop.id}
        commission={commission}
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
