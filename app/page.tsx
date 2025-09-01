import Image from "next/image";
import { ResourceTable } from "@/components/resource-table"


export default function Home() {
  return (
    <main className="p-8">
      <h1 className="text-2xl font-bold mb-4">Resources</h1>
      <ResourceTable />
    </main>
  );
}
