import { PublicFooter } from "@/components/marketing/marketing-sections";
import { PublicNavbar } from "@/components/marketing/public-navbar";

export default function MarketingLayout({
  children,
}: Readonly<{
  children: React.ReactNode;
}>) {
  return (
    <>
      <PublicNavbar />
      {children}
      <PublicFooter />
    </>
  );
}
