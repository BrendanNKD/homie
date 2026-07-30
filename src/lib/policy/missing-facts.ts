import type { AssessmentRequest } from "@/lib/contracts/assessment";

export function deriveStructuredMissingFacts(
  request: AssessmentRequest,
): string[] {
  const { situation } = request;
  const missing: string[] = [];

  if (situation.housingOption === "not_sure") {
    missing.push("The intended housing option or purchase route");
  }
  if (situation.householdType === "not_sure") {
    missing.push("The applicant household type and qualifying family structure");
  }
  if (situation.applicantCitizenship === "not_sure") {
    missing.push("The main applicant's citizenship");
  }
  if (
    situation.householdType !== "single" &&
    situation.coApplicantCitizenship === "not_sure"
  ) {
    missing.push("The co-applicant's citizenship, if there is one");
  }
  if (situation.age === null) {
    missing.push("The applicant's age");
  }
  if (
    situation.housingOption === "bto" &&
    situation.monthlyHouseholdIncome === null
  ) {
    missing.push("The average gross monthly household income");
  }
  if (situation.ownsHdb === "not_sure") {
    missing.push("Whether any applicant currently owns an HDB flat");
  }
  if (
    situation.ownsHdb === "yes" &&
    situation.hdbMopStatus === "not_sure"
  ) {
    missing.push("The HDB-confirmed minimum occupation period status");
  }
  if (situation.privatePropertyStatus === "not_sure") {
    missing.push(
      "Whether any applicant currently owns, disposed of, or never owned private property",
    );
  }
  if (
    situation.privatePropertyStatus === "disposed" &&
    situation.disposedPrivatePropertyMonthsAgo === null
  ) {
    missing.push(
      "The legal completion date or months since private-property disposal",
    );
  }
  if (
    situation.housingOption === "inherit_hdb" &&
    situation.inheritedHdb === "not_sure"
  ) {
    missing.push("Whether an HDB interest has actually been inherited");
  }

  return missing;
}
