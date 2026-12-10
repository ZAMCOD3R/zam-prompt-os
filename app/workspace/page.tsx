import { Workspace } from "@/components/workspace";
export const metadata = { title: "Workspace" };
export default async function WorkspacePage({
  searchParams,
}: {
  searchParams: Promise<{ view?: string; task?: string }>;
}) {
  const params = await searchParams;
  return (
    <Workspace view={params.view || "workspace"} initialTask={params.task} />
  );
}
