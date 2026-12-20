export function simulateLatency(ms = 60): Promise<void> {
  return new Promise((resolve) => setTimeout(resolve, ms));
}
