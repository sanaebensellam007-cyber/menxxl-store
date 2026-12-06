import Home from "@/views/home";
export const revalidate = 3600;

export const metadata = { alternates: { canonical: "/" } };
export default function Page() {
  return <Home />;
}
