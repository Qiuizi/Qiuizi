import { registry } from "@/lib/registry";
import { RegistryHome } from "@/components/registry-home";

export default function Page() {
  return <RegistryHome data={registry} />;
}