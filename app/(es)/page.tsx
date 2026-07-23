import { Landing } from "@/components/Landing";
import { getBrandLogos } from "@/lib/brands";

export default function Home() {
  return <Landing brandLogos={getBrandLogos()} />;
}
