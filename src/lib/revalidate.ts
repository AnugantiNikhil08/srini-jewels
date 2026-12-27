import { revalidatePath, revalidateTag } from 'next/cache';
// Call after anything that changes stock
export function refreshStockPages() {
  revalidateTag('products');
  revalidatePath('/'); revalidatePath('/shop'); revalidatePath('/product/[id]', 'page'); revalidatePath('/orders');
}
