import "server-only";

let activeAssessments = 0;

export function tryAcquireAssessmentPermit(): (() => void) | null {
  const maximumConcurrent = readBoundedInteger(
    process.env.MAX_CONCURRENT_ASSESSMENTS,
    1,
    1,
    4,
  );

  if (activeAssessments >= maximumConcurrent) {
    return null;
  }

  activeAssessments += 1;
  let released = false;

  return () => {
    if (!released) {
      released = true;
      activeAssessments = Math.max(0, activeAssessments - 1);
    }
  };
}

export function readAssessmentTimeoutMs(): number {
  return readBoundedInteger(
    process.env.ASSESSMENT_TIMEOUT_MS,
    210_000,
    10_000,
    300_000,
  );
}

function readBoundedInteger(
  value: string | undefined,
  fallback: number,
  minimum: number,
  maximum: number,
): number {
  if (!value) {
    return fallback;
  }

  const parsed = Number.parseInt(value, 10);
  return Number.isInteger(parsed) && parsed >= minimum && parsed <= maximum
    ? parsed
    : fallback;
}
