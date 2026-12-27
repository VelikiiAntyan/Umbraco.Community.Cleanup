import { UMB_AUTH_CONTEXT as o } from "@umbraco-cms/backoffice/auth";
import { c as e } from "./client.gen-nlD48r9z.js";
const c = async (n) => {
  const t = await n.getContext(o);
  t && t.configureClient(e);
}, a = () => {
};
export {
  c as onInit,
  a as onUnload
};
//# sourceMappingURL=entrypoint-n0xWoSkW.js.map
