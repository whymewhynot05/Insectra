/* Home — 唯一路由 `/`：Jam 舞台主页面（jam-stage.md）
   布局骨架由 Layout 提供；舞台/顶栏/Dock 内容由后续代理填充到对应 slot。 */

import Layout from "@/components/Layout";
import { StageCanvas } from "@/components/stage";

export default function Home() {
  return (
    <Layout>
      <StageCanvas />
    </Layout>
  );
}
