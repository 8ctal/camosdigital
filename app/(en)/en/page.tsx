import { Landing } from "@/components/Landing";
import { getBrandLogos } from "@/lib/brands";

export default function HomeEn() {
  return <Landing brandLogos={getBrandLogos()} />;
}
