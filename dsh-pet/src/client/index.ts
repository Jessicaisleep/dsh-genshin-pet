// client 半侧 bundle 外壳：由 tsdown 构建为 lib/client.js。
// 必须是一个「普通副作用脚本」——加载时调用 window.__ModuleLoader__.load，
// 不能包含顶层 ESM export / import（react 由 factory 的 require 取得）。
import { makeFactory } from './app';

declare const window: {
  __ModuleLoader__: {
    // eslint-disable-next-line @typescript-eslint/no-explicit-any -- DSH 全局注入的模块系统契约（f(require) => module）
    load(info: { id: string; factory: (require: (m: string) => any) => any }): void;
  };
};

// id 必须等于**包名**：DSH 的 ClientModuleSystem 以 manifest 里的包名（这里是
// dsh-genshin-pet）作为 `factories` 的键去查 `factories.has(id)` 判定「已注册」。
// 写成上游的内部标识 dsh-pet 会永远查不到 → 加载器判定「loaded without registering」，
// 再执行一次 bundle 触发 duplicate factory registration，整个客户端插件加载失败：
// overlay 与设置页插槽都不会注册（页面无宠物），控制台报
// `client-modules: duplicate factory registration for "dsh-pet"`。
// 注意：路由前缀 /dsh-pet-7340、用户数据目录 $DSH_HOME/dsh-pet 仍沿用上游内部标识，
// 与本 id 无关，不要一起改。
window.__ModuleLoader__.load({
  id: 'dsh-genshin-pet',
  factory: makeFactory(),
});
