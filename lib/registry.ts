import registryData from "@/data/registry.json";
import type { Registry, RepoEntry } from "@/lib/registry-shared";

export * from "@/lib/registry-shared";

export const registry = registryData as unknown as Registry;

export function findRepo(name: string): RepoEntry | undefined {
  return registry.repos.find((r) => r.name === name);
}