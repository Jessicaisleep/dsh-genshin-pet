/**
 * 宿主上下文的类型入口：DSH 注入的 ctx 没有可静态合并的完整服务类型。
 *
 * 本仓库的 apply 签名就是 `apply(ctx: any)`（见 ./index.ts），因为宿主服务（webServer /
 * commands / llm / connection …）没有合并进 Context 类型。与其在每个取用点各写一份 `any`，
 * 不如集中成一个受控别名：想查「哪里依赖宿主服务」，grep 一个类型名即可。
 *
 * 与上游 dsh-pet 的 `src/host/plugin/context.ts` 同口径（名字与实现一致），
 * 这样将来跟上游合并时这一处不会成为分叉点。
 * @module dsh-pet/src/host/context
 */

/* eslint-disable @typescript-eslint/no-explicit-any -- DSH 注入的 ctx 无完整静态类型，只在这一处放行 */
/** 宿主上下文（DSH 注入）。 */
export type HostContext = any;
/* eslint-enable @typescript-eslint/no-explicit-any */
