import Hero from "@/components/Hero";
import CompanyIntro from "@/components/CompanyIntro/CompanyIntro";
import ServicesShowcase from "@/components/ServicesShowcase/ServicesShowcase";
import FlowingMenu from "@/components/FlowingMenu/FlowingMenu";


export default function Home() {
  return (
    <main>
      <Hero />

      <CompanyIntro />

         {/* Your original Services section - keep it unchanged */}
       <FlowingMenu />

      {/* New FlowingMenu showcase - separate from the existing Services */}
      <ServicesShowcase />

   

      {/* Other existing sections continue here */}
    </main>
  );
}