import { Suspense } from "react";
import Workspace from "@/components/workspace";

export default function Home() {
  return (
    <Suspense fallback={<div style={{padding:40}}>CARELINK 로딩 중...</div>}>
      <Workspace />
    </Suspense>
  );
}
