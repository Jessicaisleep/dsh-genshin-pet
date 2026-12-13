/**
 * 桌面 Helper 的站点入口：优先旧版连接服务，缺失时向新宿主收集入口事件。
 *
 * 为什么需要两条来源：DSH 0.2.2-rc.2 起把登录态迁到 `@deepseek-ai/dsh-host-authentication-token`，
 * Connection 服务**移除了 `authenticatedUrl`**（其内部改为同步 emit `webserver/entry-url`
 * 收集入口，见官方 upgrade-guide `connection-page-peer`）。插件若直接调用旧方法，在 0.3 上
 * 加载即 `TypeError: ctx.connection.authenticatedUrl is not a function`。
 *
 * 两份来源互斥：`connection.authenticatedUrl` 存在即走旧路径（接收者必须是 connection 本身，
 * 解构调用会丢 this），否则同步 emit 事件让监听器把入口 push 进数组。
 *
 * 只决定「交给浏览器的入口地址」，不认证、不记日志；完整入口里的令牌只经环境变量传入
 * Helper 内存，禁止落盘、禁止进日志。
 * @module dsh-pet/src/host/site-url
 */

import type { HostContext } from './context';

/** 宿主的入口收集事件名；新版 WebServer 以自身为 subject 同步分发。 */
const ENTRY_URL_EVENT = 'webserver/entry-url';

/** 入口记录（与宿主 `WebEntryUrl` 同形；只读我们关心的两个字段）。 */
interface EntryUrl {
  url: string;
  open: boolean;
}

/**
 * 取得宿主提供的完整入口。
 *
 * @param ctx - 宿主上下文；`connection` 与 `webServer` 都可能缺，取用一律走可选链。
 * @param origin - 服务器基地址（协议 + authority），同时用作收集主题与兜底返回值。
 * @returns 已鉴权的完整入口；没有入口提供者时原样返回 `origin`。
 */
export function resolveDesktopSiteUrl(ctx: HostContext, origin: string): string {
  if (typeof ctx.connection?.authenticatedUrl === 'function') {
    return ctx.connection.authenticatedUrl(origin);
  }
  const entries: EntryUrl[] = [];
  ctx.emit(ctx.webServer, ENTRY_URL_EVENT, origin, entries);
  return entries.find((entry) => entry.open)?.url ?? origin;
}
