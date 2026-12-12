import { redirect } from 'next/navigation';

export default function AppliancesRedirectPage() {
  redirect('/products?category=appliance');
}
