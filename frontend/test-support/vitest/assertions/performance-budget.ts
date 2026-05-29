import { expect } from "vitest"

export function measureSyncOperationMs<TResult>(operation: () => TResult) {
  const startedAt = performance.now()
  const result = operation()

  return {
    durationMs: performance.now() - startedAt,
    result,
  }
}

export async function measureAsyncOperationMs<TResult>(
  operation: () => Promise<TResult>
) {
  const startedAt = performance.now()
  const result = await operation()

  return {
    durationMs: performance.now() - startedAt,
    result,
  }
}

export function expectOperationWithinBudget(
  durationMs: number,
  budgetMs: number
) {
  expect(durationMs).toBeLessThanOrEqual(budgetMs)
}
