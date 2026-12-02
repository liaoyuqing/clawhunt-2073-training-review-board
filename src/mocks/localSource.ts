import type { Application } from '../types';
import { APPLICATIONS } from './fixtures/applications';

/**
 * 构建产物 / 离线演示用的数据源：直接返回内置 mock 数据，不走网络。
 * 与 MSW 处理器（开发态、组件测试）返回同一份 fixtures。
 */
export async function loadLocalApplications(): Promise<Application[]> {
  return APPLICATIONS;
}
