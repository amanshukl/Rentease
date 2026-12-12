import { redirect } from 'next/navigation';

export default function FurnitureRedirectPage() {
  redirect('/products?category=furniture');
}
