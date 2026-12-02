import { ListPageSkeleton } from "@/components/Skeletons";

export default function Loading() {
  return <ListPageSkeleton actions={0} search rows={10} cols={6} />;
}
