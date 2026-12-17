/* eslint-disable */
/* tslint:disable */
// TypeScript checking enabled - API types are compile-time safe
/*
 * ---------------------------------------------------------------
 * ## THIS FILE WAS GENERATED VIA SWAGGER-TYPESCRIPT-API        ##
 * ##                                                           ##
 * ## AUTHOR: acacode                                           ##
 * ## SOURCE: https://github.com/acacode/swagger-typescript-api ##
 * ---------------------------------------------------------------
 */

export enum CourseModuleStatusV2 {
  CourseModuleStatusV2Draft = "DRAFT",
  CourseModuleStatusV2Approved = "APPROVED",
  CourseModuleStatusV2OnChain = "ON_CHAIN",
}

export interface AddFundsTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias?: string;
  /**
   * List of (asset class, quantity) pairs. An asset class is either "lovelace" or a token with its minting policy and token name delimited by dot (.). An empty list is allowed.
   * Example: [["lovelace", 5000000]]
   */
  deposit_value: any[][];
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  project_id: string;
}

export interface AggregateAssignmentInput {
  content_json?: JSONMap;
  description?: string;
  image_url?: string;
  title?: string;
  video_url?: string;
}

export interface AggregateChangeSummary {
  assignment_created?: boolean;
  assignment_deleted?: boolean;
  assignment_updated?: boolean;
  introduction_created?: boolean;
  introduction_deleted?: boolean;
  introduction_updated?: boolean;
  lessons_created?: number;
  lessons_deleted?: number;
  lessons_updated?: number;
  module_updated?: boolean;
  slts_created?: number;
  slts_deleted?: number;
  slts_reordered?: boolean;
  slts_skipped?: boolean;
  slts_updated?: number;
  status_changed?: boolean;
}

export interface AggregateIntroductionInput {
  content_json?: JSONMap;
  description?: string;
  image_url?: string;
  title?: string;
  video_url?: string;
}

export interface AggregateLessonInput {
  content_json?: JSONMap;
  description?: string;
  image_url?: string;
  /** SltIndex 1-based, links to SLT */
  slt_index?: number;
  title?: string;
  video_url?: string;
}

export interface AggregateSltInput {
  /** SltIndex 1-based. If provided: update. If omitted: create new */
  slt_index?: number;
  slt_text?: string;
}

export interface AggregateUpdateModuleV2Request {
  /** Assignment Assignment - full object. Omit = unchanged. */
  assignment?: AggregateAssignmentInput;
  course_id?: string;
  course_module_code?: string;
  /** DeleteAssignment DeleteAssignment - set true to delete assignment */
  delete_assignment?: boolean;
  /** DeleteIntroduction DeleteIntroduction - set true to delete introduction */
  delete_introduction?: boolean;
  description?: string;
  image_url?: string;
  /** Introduction Introduction - full object. Omit = unchanged. */
  introduction?: AggregateIntroductionInput;
  /** Lessons Lessons - flat array keyed by slt_index. Omit = unchanged. */
  lessons?: AggregateLessonInput[];
  /** SltHash SltHash - required when status = "APPROVED" */
  slt_hash?: string;
  /** Slts SLTs - full ordered list. ONLY allowed when status is DRAFT. */
  slts?: AggregateSltInput[];
  /** Status Status - only "APPROVED" is valid via this endpoint */
  status?: string;
  title?: string;
  video_url?: string;
}

export interface AggregateUpdateModuleV2Response {
  changes?: AggregateChangeSummary;
  data?: CourseModuleV2Output;
}

export interface AliasExistsResponse {
  alias?: string;
  exists?: boolean;
}

export interface AssessAssignmentsTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /** An empty list is allowed. */
  assignment_decisions: AssignmentOutcome[];
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  course_id: string;
  /** Sponsored path (Path A) — API caller needs to handle sponsorship tank. */
  sponsor_data?: SponsorData;
}

export interface Asset {
  /** @example "1000000" */
  amount?: string;
  /** @example "AndamioToken" */
  name?: string;
  /** @example "abc123def456" */
  policy_id?: string;
}

export interface AssignmentActionTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /** A text string with a maximum length of 140 characters. */
  assignment_info: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  course_id: string;
  /** Sponsored path (Path A) — API caller needs to handle sponsorship tank. */
  sponsor_data?: SponsorData;
}

export interface AssignmentCommitmentContent {
  /** Andamio's canonical-v1 hash of the stored evidence, computed by Andamio when the evidence is saved. Callers do not set it. Evidence saved before Andamio computed this hash carries the hash the caller supplied. When no saved evidence matches the on-chain value, this is the on-chain value. */
  assignment_evidence_hash?: string;
  /** The teacher's decision, once assessed. */
  assignment_outcome?: "accept" | "refuse";
  /** Derived from the chain submission; absent when it could not be derived. */
  commitment_status?:
    | "AWAITING_SUBMISSION"
    | "SUBMITTED"
    | "ACCEPTED"
    | "REFUSED"
    | "LEFT"
    | "CREDENTIAL_CLAIMED";
  /** JSON evidence data */
  evidence?: any;
}

export interface AssignmentCommitmentRecord {
  /** Andamio's canonical-v1 hash of the stored evidence, computed by Andamio when the evidence is saved. Callers do not set it. Evidence saved before Andamio computed this hash carries the hash the caller supplied. When no saved evidence matches the on-chain value, this is the on-chain value. */
  assignment_evidence_hash?: string;
  /** The teacher's decision, once assessed. Absent when the chain status could not be read. */
  assignment_outcome?: "accept" | "refuse";
  /**
   * Absent when the chain status could not be read.
   * @example "SUBMITTED"
   */
  commitment_status?:
    | "AWAITING_SUBMISSION"
    | "SUBMITTED"
    | "ACCEPTED"
    | "REFUSED"
    | "LEFT"
    | "CREDENTIAL_CLAIMED";
  /** @example "a1b2c3" */
  course_id?: string;
  /** @example "101" */
  course_module_code?: string;
  evidence?: Record<string, any>;
  /** @example "learner1" */
  participant_alias?: string;
  /**
   * The module's SLT hash, the credential the commitment is for. Empty while
   * the module has none (not approved, or unpublished).
   */
  slt_hash?: string;
}

export interface AssignmentOutcome {
  /**
   * Plain text alias. Any characters allowed.
   * @example "JohnDoe"
   */
  alias?: string;
  /** enum: accept,refuse */
  outcome?: "accept" | "refuse";
}

export interface AssignmentV2Output {
  content_json?: JSONMap;
  created_by_alias?: string;
  description?: string;
  image_url?: string;
  title?: string;
  video_url?: string;
}

export interface BadGatewayErrorResponse {
  details?: string;
  /** @example "Bad Gateway: Data the request needs could not be read; retry later." */
  message: string;
  /** @example 502 */
  status_code: number;
}

export interface BadRequestErrorResponse {
  details?: string;
  /** @example "Bad Request: Invalid input." */
  message: string;
  /** @example 400 */
  status_code: number;
}

export interface BadRequestResponse {
  details?: string;
  /** @example "Bad Request: Invalid input." */
  message: string;
  /** @example 400 */
  status_code: number;
}

export interface BatchTaskStatusResult {
  /** Why this item failed, when it did. */
  error?: string;
  /**
   * The identifier the request used for this task.
   * @example 0
   */
  index?: number;
  success?: boolean;
  /** @example "a1b2c3d4e5f6" */
  task_hash?: string;
}

export interface BatchTaskStatusUpdate {
  /**
   * The task's index in the project. Use this or task_hash.
   * @example 0
   */
  index?: number;
  /**
   * The task's on-chain hash to set. Required to reach APPROVED unless the
   * task already holds one.
   * @example "a1b2c3d4e5f6"
   */
  set_task_hash?: string;
  /**
   * The status to move the task to.
   * @example "APPROVED"
   */
  status?: "DRAFT" | "APPROVED";
  /**
   * The hash the task holds now. Use this or index.
   * @example "a1b2c3d4e5f6"
   */
  task_hash?: string;
}

export interface BatchUpdateTaskStatusRequest {
  /** @example "policy_xyz789" */
  contributor_state_id: string;
  tasks: BatchTaskStatusUpdate[];
}

export interface BatchUpdateTaskStatusResponse {
  results?: BatchTaskStatusResult[];
  /** True only when every item succeeded. */
  success?: boolean;
}

export interface ClaimCourseCredentialsTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  course_id: string;
  /** Sponsored path (Path A) — API caller needs to handle sponsorship tank. */
  sponsor_data?: SponsorData;
}

export interface ClaimProjectCredentialsTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  contributor_state_id: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  project_id: string;
}

export interface ClaimV2AccessTokenTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @example "JohnDoe"
   */
  alias: string;
}

export interface CodeErrorResponse {
  /** @example "NOT_FOUND" */
  code: string;
  /** @example "Task not found" */
  message: string;
}

export interface CommitAssignmentTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /** A text string with a maximum length of 140 characters. */
  assignment_info: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  course_id: string;
  /**
   * Hex-encoded hash of the module's SLT list, which is also its on-chain token name (exactly 64 characters).
   * @example "a1b2c3d4e5f6..."
   */
  slt_hash: string;
  /** Sponsored path (Path A) — API caller needs to handle sponsorship tank. */
  sponsor_data?: SponsorData;
}

export interface CommitTaskTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  contributor_state_id: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  project_id: string;
  /**
   * Hex-encoded identifier of the task as offered: its content, deadline, reward and native assets (exactly 64 characters).
   * @example "a1b2c3d4e5f6..."
   */
  task_hash: string;
  /** A text string with a maximum length of 140 characters. */
  task_info: string;
}

/** Request to complete verification with a CIP-30 wallet signature. */
export interface CompleteVerificationRequest {
  /**
   * SessionID is the verification session ID from the /session endpoint.
   * 	@example	550e8400-e29b-41d4-a716-446655440000
   */
  session_id: string;
  /** Signature contains the CIP-30 signature data from the wallet. */
  signature: SignatureData;
}

/** Response containing the attestation JWT upon successful verification. */
export interface CompleteVerificationResponse {
  /**
   * Alias is the Access Token alias that was verified.
   * 	@example	alice
   */
  alias?: string;
  /**
   * AttestationJWT is a signed JWT attesting to the wallet's ownership of the Access Token.
   * This JWT can be verified offline using the public key from /.well-known/jwks.json.
   * 	@example	eyJhbGciOiJSUzI1NiIsInR5cCI6IkpXVCJ9...
   */
  attestation_jwt?: string;
  /**
   * Verified indicates whether the verification was successful.
   * 	@example	true
   */
  verified?: boolean;
  /**
   * WalletAddress is the bech32 wallet address extracted from the signature.
   * 	@example	addr1qx2fxv2umyhttkxyxp8x0dlpdt3k6cwng5pxj3jhsydzer3jcu5d8ps7zex2k2xt3uqxgjqnnj83ws8lhrn648jjxtwq2ytjqp
   */
  wallet_address?: string;
}

export interface ConflictErrorResponse {
  details?: string;
  /** @example "Conflict" */
  message: string;
  /** @example 409 */
  status_code: number;
}

export interface ContributorCommitmentItem {
  /** Off-chain content (nested) */
  content?: TaskCommitmentContent;
  /** Hex-encoded */
  on_chain_content?: string;
  /** On-chain status */
  on_chain_status:
    | "pending"
    | "committed"
    | "accepted"
    | "refused"
    | "denied"
    | "abandoned";
  project_id: string;
  /** Data source indicator */
  source: string;
  submission_tx?: string;
  /** Identifiers */
  task_hash: string;
}

export interface ContributorCommitmentResponse {
  data: ContributorCommitmentItem;
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface ContributorCommitmentsResponse {
  data: ContributorCommitmentItem[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface ContributorProjectListItem {
  /** Off-chain content (nested) */
  content?: ProjectContent;
  contributor_state_id?: string;
  created_at?: string;
  created_slot?: number;
  created_tx?: string;
  managers?: string[];
  owner?: string;
  prerequisites?: ProjectPrerequisite[];
  project_address?: string;
  /** On-chain fields (top level) */
  project_id: string;
  /** Data source indicator */
  source: string;
  treasury_address?: string;
}

export interface ContributorProjectsResponse {
  data: ContributorProjectListItem[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface Course {
  content?: CourseContentInput;
  course_address?: string;
  /** @example "policy_abc123" */
  course_id: string;
  created_slot?: number;
  created_tx?: string;
  /** @example "addr1_owner" */
  owner?: string;
  /** @example "merged" */
  source: string;
  student_state_id?: string;
  teachers?: string[];
}

export interface CourseContent {
  description?: string;
  image_url?: string;
  is_public?: boolean;
  title?: string;
}

export interface CourseContentInput {
  category?: string;
  /** @example "Learn blockchain basics" */
  description?: string;
  /** @example "https://example.com/image.png" */
  image_url?: string;
  /** @example true */
  is_public?: boolean;
  /** @example "Introduction to Cardano" */
  title: string;
  video_url?: string;
}

export interface CourseModule {
  created_by?: string;
  prerequisites?: string[];
  slt_hash: string;
  slts?: string[];
}

export interface CourseModuleEntity {
  course_id: string;
  course_module_code?: string;
  created_at?: string;
  description?: string;
  image_url?: string;
  is_live?: boolean;
  module_status?: string;
  slt_hash: string;
  sort_order?: number;
  title?: string;
  updated_at?: string;
  video_url?: string;
}

export interface CourseModuleV2Output {
  /** Assignment One-to-one optional */
  assignment?: AssignmentV2Output;
  course_module_code?: string;
  created_by_alias?: string;
  description?: string;
  image_url?: string;
  introduction?: IntroductionV2Output;
  /** Read from chain; absent when the on-chain state could not be read. */
  is_live?: boolean;
  /** Read from chain; absent when the on-chain state could not be read. */
  module_status?: CourseModuleStatusV2;
  /** SltHash Hash of SLT list, used as module token name */
  slt_hash?: string;
  slts?: SltV2Output[];
  title?: string;
  video_url?: string;
}

export interface CreateCourseTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /** Sponsored path (Path A) — API caller needs to handle sponsorship tank. */
  sponsor_data?: SponsorData;
  teachers?: string[];
}

export interface CreateModuleRequest {
  content?: ModuleContentInput;
}

export interface CreateProjectTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /**
   * List of [course_id, [slt_hash, ...]] tuples — each prerequisite course's ID paired with the array of its required SLT hashes. The tuple type has no Swagger 2.0 equivalent; the inner shape is not otherwise expressible here. An empty list is allowed and means no prerequisites.
   * Example: [["ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef", ["c8bc55db03d6ead9c8bc55db03d6ead9c8bc55db03d6ead9c8bc55db03d6ead9"]]]
   */
  course_prereqs: any[][];
  /** Ignored: at creation the owner is the project's only manager. Add more with POST /v2/tx/project/owner/managers/manage. */
  managers?: string[];
}

export interface CreateTaskRequest {
  /** @example "Build a responsive login page" */
  content?: string;
  content_json?: Record<string, any>;
  /** @example "policy_xyz789" */
  contributor_state_id: string;
  /** @example "1735689600000" */
  expiration_time: string;
  /** @example "5000000" */
  lovelace_amount: string;
  /**
   * The on-chain hash the task will have once published. Optional; the task
   * is created as DRAFT either way. A hash another task holds, or a task
   * already on chain holds, is refused with 409.
   * @example "a1b2c3d4e5f6"
   */
  task_hash?: string;
  /** @example "Build login page" */
  title: string;
  tokens?: CreateTaskToken[];
}

export interface CreateTaskToken {
  /** @example "MyToken" */
  asset_name: string;
  /** @example "abc123def456" */
  policy_id: string;
  /** @example "100" */
  quantity: string;
}

export interface CredentialModuleInfo {
  course_module_code?: string;
  slt_hash?: string;
  title?: string;
}

export interface DashboardCommitmentSummary {
  course_id?: string;
  slt_hash?: string;
  status: string;
}

export interface DashboardCounts {
  completed_courses?: number;
  contributing_projects?: number;
  enrolled_courses?: number;
  managing_projects?: number;
  pending_project_assessments?: number;
  pending_reviews?: number;
  teaching_courses?: number;
  total_credentials?: number;
}

export interface DashboardCourseSummary {
  course_id: string;
  description?: string;
  image_url?: string;
  title?: string;
}

export interface DashboardCredentialSummary {
  course_id: string;
  course_title?: string;
  credentials?: string[];
}

export interface DashboardPendingAssessmentSummary {
  count?: number;
  project_id: string;
  project_title?: string;
}

export interface DashboardPendingReviewSummary {
  count?: number;
  course_id: string;
  course_title?: string;
}

export interface DashboardProjectPrerequisite {
  course_id?: string;
  slt_hashes?: string[];
}

export interface DashboardProjectSummary {
  description?: string;
  image_url?: string;
  project_id: string;
  title?: string;
}

export interface DashboardProjectWithPrereqs {
  image_url?: string;
  prerequisites?: DashboardProjectPrerequisite[];
  project_id: string;
  /** true if user has all required credentials */
  qualified?: boolean;
  title?: string;
}

export interface DashboardResponse {
  counts?: DashboardCounts;
  projects?: ProjectsDashboard;
  student?: StudentDashboard;
  teacher?: TeacherDashboard;
  user?: DashboardUser;
}

export interface DashboardResponseWrapper {
  data: DashboardResponse;
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface DashboardUser {
  alias: string;
  wallet_address?: string;
}

export interface DeleteModuleV2Request {
  course_id?: string;
  course_module_code?: string;
}

export interface DeleteTaskRequest {
  /** @example "policy_xyz789" */
  contributor_state_id: string;
  /** @example 0 */
  index: number;
}

/** Error details with code, message, and optional debug info */
export interface ErrorDetail {
  /**
   * Code is a stable machine-readable error identifier.
   * @example "BAD_REQUEST"
   */
  code: string;
  /**
   * Details carries optional additional debug context.
   * @example "Field 'email' is required"
   */
  details?: string;
  /**
   * Message is a human-readable description of the error.
   * @example "Invalid input provided"
   */
  message: string;
}

/** Standard error response envelope */
export interface ErrorEnvelope {
  /** Error details with code, message, and optional debug info */
  error: ErrorDetail;
}

/** Standard error response envelope */
export interface ErrorResponse {
  /** Error details with code, message, and optional debug info */
  error: ErrorDetail;
}

export interface ForbiddenErrorResponse {
  details?: string;
  /** @example "Forbidden: Insufficient permissions or tier access." */
  message: string;
  /** @example 403 */
  status_code: number;
}

export interface GetContributorCommitmentRequest {
  project_id?: string;
  task_hash?: string;
}

export interface GetStudentAssignmentCommitmentRequest {
  course_id?: string;
  /** Human-readable code (e.g., "101") - used for lookup */
  course_module_code?: string;
  /** On-chain hash - required for on-chain lookup */
  slt_hash?: string;
}

export interface InternalServerErrorResponse {
  details?: string;
  /** @example "Internal Server Error: An unexpected error occurred." */
  message: string;
  /** @example 500 */
  status_code: number;
}

export interface IntroductionV2Output {
  content_json?: JSONMap;
  created_by_alias?: string;
  description?: string;
  image_url?: string;
  title?: string;
  video_url?: string;
}

export type JSONMap = Record<string, any>;

export interface LessonV2Output {
  content_json?: JSONMap;
  created_by_alias?: string;
  description?: string;
  image_url?: string;
  title?: string;
  video_url?: string;
}

export interface ListManagerTasksRequest {
  project_id?: string;
}

export interface ListProjectCommitmentsRequest {
  project_id?: string;
}

export interface ListStudentAssignmentCommitmentsRequest {
  course_id?: string;
}

export interface ListTasksRequest {
  project_id?: string;
}

export interface ListTeacherAssignmentCommitmentsRequest {
  course_id?: string;
}

export interface ListTeacherCourseModulesRequest {
  course_id?: string;
}

export interface LoginSession {
  /** @example "2025-01-24T12:00:00Z" */
  expires_at: string;
  /** @example "session-123" */
  id: string;
  /** @example "abc123xyz" */
  nonce: string;
}

export interface ManageContributorBlacklistTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /** An empty list is allowed. */
  aliases_to_add: string[];
  /** An empty list is allowed. */
  aliases_to_remove: string[];
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  project_id: string;
}

export interface ManageManagersTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /** An empty list is allowed. */
  managers_to_add: string[];
  /** An empty list is allowed. */
  managers_to_remove: string[];
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  project_id: string;
}

export interface ManageModulesTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  course_id: string;
  /** An empty list is allowed. */
  modules_to_add: MintModuleV2[];
  /** An empty list is allowed. */
  modules_to_remove: string[];
  /** An empty list is allowed. */
  modules_to_update: UpdateModuleV2[];
  /** Sponsored path (Path A) — API caller needs to handle sponsorship tank. */
  sponsor_data?: SponsorData;
}

export interface ManageTasksTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  contributor_state_id: string;
  /**
   * List of (asset class, quantity) pairs. An asset class is either "lovelace" or a token with its minting policy and token name delimited by dot (.). An empty list is allowed.
   * Example: [["lovelace", 5000000]]
   */
  deposit_value: any[][];
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  project_id: string;
  /** An empty list is allowed. */
  tasks_to_add: TaskData[];
  /** An empty list is allowed. */
  tasks_to_remove: TaskData[];
}

export interface ManageTeachersTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  course_id: string;
  /** Sponsored path (Path A) — API caller needs to handle sponsorship tank. */
  sponsor_data?: SponsorData;
  /** An empty list is allowed. */
  teachers_to_add: string[];
  /** An empty list is allowed. */
  teachers_to_remove: string[];
}

export interface ManagerCommitmentItem {
  /** Off-chain content (nested) - contributor's evidence */
  content?: TaskCommitmentContent;
  /** Hex-encoded */
  on_chain_content?: string;
  /** Identifiers */
  project_id: string;
  /** Data source indicator */
  source: string;
  /** On-chain submission info */
  submission_tx?: string;
  submitted_by: string;
  /** Task context */
  task?: ManagerCommitmentTaskInfo;
  task_hash: string;
}

export interface ManagerCommitmentTaskInfo {
  assets?: Asset[];
  expiration?: string;
  expiration_posix?: number;
  lovelace_amount?: number;
  on_chain_content?: string;
}

export interface ManagerCommitmentsResponse {
  data: ManagerCommitmentItem[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface ManagerProjectListItem {
  /** Off-chain content (nested) */
  content?: ProjectContent;
  contributor_state_id?: string;
  created_at?: string;
  created_slot?: number;
  created_tx?: string;
  managers?: string[];
  owner?: string;
  /** Pending assessments for this manager */
  pending_assessments?: PendingAssessmentSummary[];
  prerequisites?: ProjectPrerequisite[];
  project_address?: string;
  /** On-chain fields (top level) */
  project_id: string;
  /** Data source indicator */
  source: string;
  treasury_address?: string;
}

export interface ManagerProjectsResponse {
  data: ManagerProjectListItem[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface MergedAssignmentContent {
  /** Tiptap JSON content */
  content_json?: Record<string, any>;
  description?: string;
  image_url?: string;
  title?: string;
  video_url?: string;
}

export interface MergedAssignmentResponse {
  /** Off-chain content */
  content?: MergedAssignmentContent;
  /** Course and module context */
  course_id: string;
  course_module_code: string;
  /** On-chain fields */
  created_by?: string;
  slt_hash?: string;
  /** Data source indicator */
  source: string;
}

export interface MergedAssignmentResponseWrapper {
  data: MergedAssignmentResponse;
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface MergedCourseDetail {
  /** Off-chain content (nested) */
  content?: CourseContent;
  course_address?: string;
  /** On-chain fields (top level) */
  course_id: string;
  modules?: CourseModule[];
  /** Alias of the course owner */
  owner?: string;
  past_students?: string[];
  /** Data source indicator */
  source: string;
  student_state_id?: string;
  students?: string[];
  teachers?: string[];
}

export interface MergedCourseDetailResponse {
  data: MergedCourseDetail;
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface MergedCourseListItem {
  /** Off-chain content (nested) */
  content?: CourseContent;
  course_address?: string;
  /** On-chain fields (top level) */
  course_id: string;
  created_slot?: number;
  created_tx?: string;
  owner?: string;
  /** Data source indicator */
  source: string;
  student_state_id?: string;
  teachers?: string[];
}

export interface MergedCourseModuleItem {
  /** Off-chain content */
  content?: ModuleContent;
  /** Course context */
  course_id: string;
  /** On-chain fields */
  created_by?: string;
  /** SLT hashes from chain */
  on_chain_slts?: string[];
  /** On-chain prerequisite module hashes */
  prerequisites?: string[];
  /**
   * Primary identifier - matches on-chain slts_hash and off-chain slt_hash.
   * Empty string for db_only drafts without SLTs computed yet.
   */
  slt_hash?: string;
  /** Data source indicator */
  source: string;
}

export interface MergedCourseModulesPublicResponse {
  data: PublicCourseModuleItem[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface MergedCourseModulesResponse {
  data: MergedCourseModuleItem[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface MergedCoursesResponse {
  data: MergedCourseListItem[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface MergedIntroductionContent {
  /** Tiptap JSON content */
  content_json?: Record<string, any>;
  description?: string;
  image_url?: string;
  title?: string;
  video_url?: string;
}

export interface MergedIntroductionResponse {
  content?: MergedIntroductionContent;
  course_id: string;
  course_module_code: string;
  created_by?: string;
  slt_hash?: string;
  /** "merged", "chain_only" */
  source: string;
}

export interface MergedIntroductionResponseWrapper {
  data: MergedIntroductionResponse;
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface MergedLessonContent {
  /** Tiptap JSON content */
  content_json?: Record<string, any>;
  description?: string;
  image_url?: string;
  title?: string;
  video_url?: string;
}

export interface MergedLessonResponse {
  content?: MergedLessonContent;
  course_id: string;
  course_module_code: string;
  created_by?: string;
  slt_hash?: string;
  slt_index: number;
  slt_text?: string;
  /** "merged", "chain_only" */
  source: string;
}

export interface MergedLessonResponseWrapper {
  data: MergedLessonResponse;
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface MergedProjectDetail {
  assessments?: ProjectAssessmentOnChain[];
  /** Off-chain content (nested) */
  content?: ProjectContent;
  contributor_state_id?: string;
  contributors?: ProjectContributorOnChain[];
  credential_claims?: ProjectCredentialClaimOnChain[];
  managers?: string[];
  owner?: string;
  prerequisites?: ProjectPrerequisite[];
  /** On-chain fields (top level) */
  project_id: string;
  /** Data source indicator */
  source: string;
  submissions?: ProjectSubmissionOnChain[];
  tasks?: ProjectTaskOnChain[];
  treasury_address?: string;
  /** Native assets at the treasury address on chain. Omitted with treasury_balance. */
  treasury_assets?: Asset[];
  /** Lovelace in the project treasury, including the 5 ADA reserve. Spendable lovelace is this value minus 5 ADA. Omitted when the balance is not available; a meta.warning then says so, unless the project has no on-chain treasury yet. */
  treasury_balance?: number;
  treasury_fundings?: ProjectTreasuryFundingOnChain[];
}

export interface MergedProjectDetailResponse {
  data: MergedProjectDetail;
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface MergedProjectListItem {
  available_task_count?: number;
  /** Off-chain content (nested) */
  content?: ProjectContent;
  contributor_state_id?: string;
  created_at?: string;
  created_slot?: number;
  created_tx?: string;
  managers?: string[];
  owner?: string;
  prerequisites?: ProjectPrerequisite[];
  project_address?: string;
  /** On-chain fields (top level) */
  project_id: string;
  /** Data source indicator */
  source: string;
  /** Aggregated task reward data (computed from on-chain detail) */
  total_reward_lovelace?: number;
  treasury_address?: string;
}

export interface MergedProjectsResponse {
  data: MergedProjectListItem[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface MergedSltItem {
  created_by?: string;
  has_lesson?: boolean;
  lesson?: MergedLessonContent;
  slt_index?: number;
  slt_text?: string;
}

export interface MergedSltsResponse {
  course_id: string;
  course_module_code: string;
  created_by?: string;
  slt_hash?: string;
  slts?: MergedSltItem[];
  /** "merged", "chain_only" */
  source: string;
}

export interface MergedSltsResponseWrapper {
  data: MergedSltsResponse;
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface MergedTaskListItem {
  /** Native assets */
  assets?: Asset[];
  /** Number of active (non-terminal) commitments on this task */
  commitment_count?: number;
  /** Off-chain content (nested) */
  content?: TaskContent;
  contributor_state_id?: string;
  created_by?: string;
  /** ISO timestamp */
  expiration?: string;
  expiration_posix?: number;
  lovelace_amount?: number;
  /** Hex-encoded */
  on_chain_content?: string;
  project_id: string;
  /** Data source indicator */
  source: string;
  /** On-chain fields (top level) */
  task_hash?: string;
  /** Off-chain task index (for draft identification) */
  task_index?: number;
  /** DRAFT or APPROVED for a row not on chain; ON_CHAIN or EXPIRED, read from chain, for a task on chain. */
  task_status?: "DRAFT" | "APPROVED" | "ON_CHAIN" | "EXPIRED";
}

export interface MergedTasksResponse {
  data: MergedTaskListItem[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

/** Optional metadata for API responses */
export interface Meta {
  /** Pagination metadata for list endpoints */
  pagination?: Pagination;
  warning?: string;
}

export interface MintAccessTokenTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /** Self-funded path: Bech32 address of the access token recipient. Send exactly one of initiator_data or sponsor_data. */
  initiator_data?: string;
  /** Sponsored path (Path A). Send exactly one of sponsor_data or initiator_data. */
  sponsor_data?: MintSponsorData;
}

export interface MintModuleV2 {
  allowed_student_state_ids?: string[];
  prereq_credential_hashes?: string[];
  slts: string[];
}

export interface MintSponsorData {
  /**
   * Bech32 address of the end-user wallet that will receive the minted access token.
   * MUST differ from sponsor_address — the sponsor pays fees but does not receive the token.
   */
  access_token_receiver: string;
  /** UTxO reference for collateral (format: txhash#index) returned by getStaticInfo() from the utxos.dev SDK. */
  collateral_utxo_ref: string;
  /** Bech32 address of the sponsor wallet that funds the transaction. */
  sponsor_address: string;
  /**
   * UTxO reference (format: txhash#index) returned by getStaticInfo() from the utxos.dev SDK.
   * Do not pick arbitrary UTxOs — the sponsorship contract requires this exact reference.
   */
  static_utxo_ref: string;
}

export interface ModuleContent {
  /** Full assignment content (AssignmentV2) */
  assignment?: any;
  course_module_code?: string;
  description?: string;
  image_url?: string;
  /** Full introduction content (IntroductionV2) */
  introduction?: any;
  is_live?: boolean;
  module_status?: string;
  /** Full SLT content ([]SltV2) */
  slts?: any;
  title?: string;
  video_url?: string;
}

export interface ModuleContentInput {
  course_module_code?: string;
  description?: string;
  image_url?: string;
  is_live?: boolean;
  module_status?: string;
  sort_order?: number;
  title?: string;
  video_url?: string;
}

export interface NotFoundErrorResponse {
  details?: string;
  /** @example "Not Found: The requested resource could not be found." */
  message: string;
  /** @example 404 */
  status_code: number;
}

/** Pagination metadata for list endpoints */
export interface Pagination {
  /**
   * Page is the current page number (1-based).
   * @example 1
   */
  page: number;
  /**
   * PageSize is the number of items per page.
   * @example 20
   */
  page_size: number;
  /**
   * Total is the total number of items across all pages.
   * @example 100
   */
  total: number;
}

export interface PendingAssessmentSummary {
  on_chain_content?: string;
  submission_tx?: string;
  submitted_by: string;
  task_hash: string;
}

/** Response containing the current state of a tracked transaction. */
export interface PendingTxResponse {
  /**
   * Timestamp when the transaction was confirmed on-chain (RFC3339 format, null if not yet confirmed)
   * @example "2026-01-19T12:00:30Z"
   */
  confirmed_at?: string;
  /**
   * Timestamp when the transaction was registered (RFC3339 format)
   * @example "2026-01-19T12:00:00Z"
   */
  created_at?: string;
  /**
   * Failure reason code for permanent failures (e.g., TASK_NOT_FOUND, MODULE_NOT_FOUND)
   * @example "TASK_NOT_FOUND"
   */
  failure_reason?: string;
  /**
   * Optional instance ID (course_id or project_id)
   * @example "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2"
   */
  instance_id?: string;
  /**
   * Last error message if the transaction failed
   * @example ""
   */
  last_error?: string;
  /** Optional metadata stored with the transaction */
  metadata?: Record<string, string>;
  /**
   * Number of 404 poll cycles (transaction not yet indexed)
   * @example 0
   */
  not_indexed_count?: number;
  /**
   * Number of retry attempts for confirmation polling (error retries only, not 404s)
   * @example 0
   */
  retry_count?: number;
  /**
   * Current state in the transaction lifecycle
   * @example "pending"
   */
  state?: "pending" | "confirmed" | "updated" | "failed" | "expired";
  /**
   * Transaction hash (64 hex characters)
   * @example "8a3b5c7d9e1f2a4b6c8d0e2f4a6b8c0d2e4f6a8b0c2d4e6f8a0b2c4d6e8f0a2b"
   */
  tx_hash?: string;
  /**
   * Transaction type
   * @example "assignment_submit"
   */
  tx_type?:
    | "course_create"
    | "course_enroll"
    | "modules_manage"
    | "teachers_update"
    | "managers_manage"
    | "assignment_submit"
    | "assessment_assess"
    | "credential_claim"
    | "project_create"
    | "project_join"
    | "tasks_manage"
    | "task_submit"
    | "task_assess"
    | "project_credential_claim"
    | "blacklist_update"
    | "treasury_fund"
    | "access_token_mint";
  /**
   * Timestamp of the last state update (RFC3339 format)
   * @example "2026-01-19T12:01:00Z"
   */
  updated_at?: string;
  /**
   * User ID who registered the transaction
   * @example "user_abc123"
   */
  user_id?: string;
}

export interface PostProjectContributorCommitmentSubmitJSONRequestBody {
  /** Evidence is required. Andamio computes the evidence hash from it. */
  evidence: JSONMap;
  task_hash: string;
}

export interface PostUserAccessTokenAliasJSONRequestBody {
  access_token_alias?: string;
}

export interface Project {
  content?: ProjectContentInput;
  contributor_state_id?: string;
  created_at?: string;
  created_slot?: number;
  created_tx?: string;
  managers?: string[];
  owner?: string;
  project_address?: string;
  /** @example "policy_xyz789" */
  project_id: string;
  /** @example "merged" */
  source: string;
  treasury_address?: string;
}

export interface ProjectAssessmentOnChain {
  assessed_by: string;
  /** ACCEPTED, REFUSED, DENIED */
  decision: string;
  slot?: number;
  task_hash: string;
  tx?: string;
}

export interface ProjectContent {
  /**
   * The project's configured commission rate on task reward payouts, as a decimal fraction (0.05 = 5%). Not included in the user projects list; absent with the rest of content when source is chain_only.
   * @example 0.05
   */
  commission_rate?: number;
  description?: string;
  image_url?: string;
  title?: string;
}

export interface ProjectContentInput {
  category?: string;
  description?: string;
  image_url?: string;
  /** @example true */
  is_public?: boolean;
  /** @example "Cardano Developer Tools" */
  title: string;
  video_url?: string;
}

export interface ProjectContributorOnChain {
  alias: string;
}

export interface ProjectCredentialClaimOnChain {
  alias: string;
  slot?: number;
  tx?: string;
}

export interface ProjectOutcome {
  /**
   * Plain text alias. Any characters allowed.
   * @example "JohnDoe"
   */
  alias?: string;
  /** enum: accept,refuse,deny */
  outcome?: "accept" | "refuse" | "deny";
}

export interface ProjectPrerequisite {
  course_id?: string;
  slt_hashes?: string[];
}

export interface ProjectSubmissionOnChain {
  /** Commitment status of this submission. ABANDONED is a contributor who left the task. */
  commitment_status?:
    | "COMMITTED"
    | "REFUSED"
    | "ACCEPTED"
    | "DENIED"
    | "ABANDONED";
  on_chain_content?: string;
  slot?: number;
  submission_tx?: string;
  submitted_by: string;
  task_hash: string;
}

export interface ProjectTaskOnChain {
  /** Native assets */
  assets?: Asset[];
  contributor_state_id?: string;
  created_by?: string;
  /** ISO timestamp */
  expiration?: string;
  expiration_posix?: number;
  lovelace_amount?: number;
  /** Hex-encoded */
  on_chain_content?: string;
  task_hash: string;
}

export interface ProjectTreasuryFundingOnChain {
  alias?: string;
  assets?: Asset[];
  lovelace_amount?: number;
  slot?: number;
  tx_hash: string;
}

export interface ProjectsDashboard {
  contributing?: DashboardProjectSummary[];
  managing?: DashboardProjectSummary[];
  pending_assessments?: DashboardPendingAssessmentSummary[];
  total_pending_assessments?: number;
  with_prerequisites?: DashboardProjectWithPrereqs[];
}

export interface PublicCourseModuleItem {
  /** Off-chain content */
  content?: PublicModuleContent;
  /** Course context */
  course_id: string;
  /** On-chain fields */
  created_by?: string;
  /** SLT text from chain */
  on_chain_slts?: string[];
  /** On-chain prerequisite module hashes */
  prerequisites?: string[];
  /** Primary identifier - on-chain slts_hash */
  slt_hash: string;
  /** Data source indicator */
  source: string;
}

export interface PublicModuleContent {
  course_module_code?: string;
  description?: string;
  image_url?: string;
  is_live?: boolean;
  title?: string;
}

export interface PublishModuleV2Request {
  course_id?: string;
  course_module_code?: string;
}

export interface QualifiedContributorsResponse {
  aliases?: string[];
  project_id?: string;
  /**
   * Status indicates the reason for an empty aliases list.
   * "ok" — prerequisites are configured and the intersection was computed.
   * "no_prerequisites_configured" — the project has no prerequisites on-chain; every alias is vacuously qualified.
   */
  status?: string;
  total_count?: number;
  truncated?: boolean;
}

export interface QualifiedContributorsResponseEnvelope {
  data: QualifiedContributorsResponse;
}

export interface RateLimitErrorResponse {
  /** @example "Too many requests (minute limit)" */
  error:
    | "Too many requests (second limit)"
    | "Too many requests (minute limit)"
    | "Daily quota exceeded"
    | "Monthly quota exceeded";
}

export interface RegisterCourseV2Request {
  category?: string;
  course_id?: string;
  description?: string;
  image_url?: string;
  is_public?: boolean;
  title?: string;
  video_url?: string;
}

export interface RegisterModuleFromChainRequest {
  course_id?: string;
  course_module_code?: string;
  slt_hash?: string;
}

export interface RegisterModuleResponse {
  data: RegisterModuleResponse;
  /** Optional metadata for API responses */
  meta?: Meta;
}

/** Request body for registering a transaction with the TX State Machine. After submitting a signed transaction to the Cardano network, register it here so the Gateway can track confirmation and automatically update its off-chain record. */
export interface RegisterPendingTxRequest {
  /**
   * Optional instance ID (course_id or project_id) for scoping
   * @example "a1b2c3d4e5f6a7b8c9d0e1f2a3b4c5d6e7f8a9b0c1d2e3f4a5b6c7d8e9f0a1b2"
   */
  instance_id?: string;
  /** Optional metadata for off-chain data needed during the off-chain update (e.g., policy_id, module_code) */
  metadata?: Record<string, string>;
  /**
   * Transaction hash (64 hex characters) returned from wallet.submitTx()
   * @example "8a3b5c7d9e1f2a4b6c8d0e2f4a6b8c0d2e4f6a8b0c2d4e6f8a0b2c4d6e8f0a2b"
   */
  tx_hash: string;
  /**
   * Transaction type - determines which on-chain event confirms the transaction and which off-chain update follows
   * @example "assignment_submit"
   */
  tx_type:
    | "course_create"
    | "course_enroll"
    | "modules_manage"
    | "teachers_update"
    | "managers_manage"
    | "assignment_submit"
    | "assessment_assess"
    | "credential_claim"
    | "project_create"
    | "project_join"
    | "tasks_manage"
    | "task_submit"
    | "task_assess"
    | "project_credential_claim"
    | "blacklist_update"
    | "treasury_fund"
    | "access_token_mint";
}

export interface RegisterProjectV2Request {
  description?: string;
  image_url?: string;
  project_id?: string;
  title?: string;
}

export interface ReviewAssignmentCommitmentV2Request {
  course_id?: string;
  course_module_code?: string;
  /** Decision "accept" or "refuse" */
  decision?: string;
  participant_alias?: string;
}

export interface ServiceUnavailableErrorResponse {
  details?: string;
  /** @example "Service Unavailable - The service is temporarily unable to handle the request; retry later." */
  message: string;
  /** @example 503 */
  status_code: number;
}

/** CIP-30 signature data from a Cardano wallet, containing the COSE_Sign1 signature and COSE_Key. */
export interface SignatureData {
  /** @example "a4010103272006215820..." */
  key: string;
  /** @example "84582aa201276761..." */
  signature: string;
}

export interface SltV2Output {
  created_by_alias?: string;
  lesson?: LessonV2Output;
  /** SltIndex 1-based */
  slt_index?: number;
  slt_text?: string;
}

export interface SponsorData {
  /** UTxO reference for collateral (format: txhash#index) returned by getStaticInfo() from the utxos.dev SDK. */
  collateral_utxo_ref: string;
  /** Bech32 address of the sponsor wallet that funds the transaction. */
  sponsor_address: string;
  /**
   * UTxO reference (format: txhash#index) returned by getStaticInfo() from the utxos.dev SDK.
   * Do not pick arbitrary UTxOs — the sponsorship contract requires this exact reference.
   */
  static_utxo_ref: string;
}

/** Request to start an Access Token ownership verification session. */
export interface StartVerificationRequest {
  /**
   * Alias is the Access Token alias to verify ownership of.
   * 	@example	alice
   * @minLength 1
   * @maxLength 64
   */
  alias: string;
}

/** Response containing session details for the wallet to sign. */
export interface StartVerificationResponse {
  /**
   * ExpiresAt is the timestamp when this session expires (5 minutes from creation).
   * 	@example	2026-03-10T12:05:00Z
   */
  expires_at?: string;
  /**
   * Nonce is the message that must be signed by the wallet using CIP-30.
   * 	@example	Sign this message to verify Andamio Access Token ownership: a1b2c3d4...
   */
  nonce?: string;
  /**
   * SessionID is the unique identifier for this verification session.
   * 	@example	550e8400-e29b-41d4-a716-446655440000
   */
  session_id?: string;
}

export interface StudentAssignmentCommitmentItem {
  /** Off-chain content (nested) */
  content?: AssignmentCommitmentContent;
  course_id: string;
  course_module_code: string;
  /** Hex-encoded on-chain content */
  on_chain_content?: string;
  /** On-chain status */
  on_chain_status: string;
  /** Identifiers */
  slt_hash: string;
  /** Data source indicator */
  source: string;
}

export interface StudentAssignmentCommitmentResponse {
  data: StudentAssignmentCommitmentItem;
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface StudentAssignmentCommitmentsResponse {
  data: StudentAssignmentCommitmentItem[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface StudentCourseCredential {
  /** Claimed credentials (slt_hashes from on-chain, for completed courses) */
  claimed_credentials?: string[];
  /** Course identity */
  course_id: string;
  course_title?: string;
  /** "enrolled", "completed" */
  enrollment_status: string;
  /** Enrollment state (from on-chain) */
  is_enrolled?: boolean;
  /** Module metadata (off-chain, for resolving slt_hash → title/code) */
  modules?: CredentialModuleInfo[];
  /** Data source indicator */
  source: string;
}

export interface StudentCourseListItem {
  /** Off-chain content (nested) */
  content?: CourseContent;
  course_address?: string;
  /** On-chain fields (top level) */
  course_id: string;
  created_slot?: number;
  created_tx?: string;
  /** "enrolled" or "completed" */
  enrollment_status: string;
  owner?: string;
  /** Data source indicator */
  source: string;
  student_state_id?: string;
  teachers?: string[];
}

export interface StudentCoursesResponse {
  data: StudentCourseListItem[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface StudentCredentialsResponse {
  data: StudentCourseCredential[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface StudentDashboard {
  commitments?: DashboardCommitmentSummary[];
  completed_courses?: DashboardCourseSummary[];
  credentials_by_course?: DashboardCredentialSummary[];
  enrolled_courses?: DashboardCourseSummary[];
  total_credentials?: number;
}

export interface SubmitAssignmentCommitmentV2Request {
  course_id: string;
  /** Evidence is required. Andamio computes the evidence hash from it. */
  evidence: JSONMap;
  slt_hash: string;
}

export interface SuccessResponse {
  /** @example "Operation completed" */
  message?: string;
  /** @example true */
  success: boolean;
}

export interface Task {
  content?: TaskContentInput;
  contributor_state_id?: string;
  created_by?: string;
  expiration?: string;
  expiration_posix?: number;
  lovelace_amount?: number;
  on_chain_content?: string;
  project_id: string;
  source: string;
  /** @example "hash_abc123" */
  task_hash: string;
}

export interface TaskActionTxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  project_id: string;
  /** A text string with a maximum length of 140 characters. */
  project_info?: string;
}

export interface TaskCommitmentContent {
  /** Manager who assessed */
  assessed_by?: string;
  /**
   * Commitment status. DRAFT is evidence saved but not submitted. REWARDED is
   * accepted and followed by a later submission or a credential claim by the
   * same contributor. ABANDONED is a contributor who left the task.
   */
  commitment_status?:
    | "DRAFT"
    | "COMMITTED"
    | "ACCEPTED"
    | "REFUSED"
    | "DENIED"
    | "REWARDED"
    | "ABANDONED";
  /** Tiptap JSON document */
  evidence?: any;
  /** Andamio's canonical-v1 hash of the stored evidence, computed by Andamio when the evidence is saved. Callers do not set it. */
  task_evidence_hash?: string;
  task_outcome?: "accept" | "refuse" | "deny";
}

export interface TaskCommitmentRecord {
  /**
   * Commitment status. DRAFT is evidence saved but not submitted on chain.
   * Absent when the chain status could not be read.
   * @example "DRAFT"
   */
  commitment_status?:
    | "DRAFT"
    | "COMMITTED"
    | "ACCEPTED"
    | "REFUSED"
    | "DENIED"
    | "REWARDED"
    | "ABANDONED";
  /** @example "contributor1" */
  contributor_alias?: string;
  evidence?: Record<string, any>;
  /** Andamio's canonical-v1 hash of the stored evidence, computed by Andamio when the evidence is saved. Callers do not set it. */
  task_evidence_hash?: string;
  /** @example "a1b2c3" */
  task_hash?: string;
  /** The manager's decision, once assessed. Absent when the chain status could not be read. */
  task_outcome?: "accept" | "refuse" | "deny";
}

export interface TaskContent {
  /** Rich Tiptap JSON document */
  content_json?: any;
  description?: string;
  task_index?: number;
  title?: string;
}

export interface TaskContentInput {
  description?: string;
  image_url?: string;
  title?: string;
}

export interface TaskData {
  /**
   * Unix timestamp (milliseconds) for task expiration
   * @example 1776421758000
   */
  expiration_posix?: number;
  /**
   * Amount in lovelace
   * @example 2000000
   */
  lovelace_amount?: number;
  /** List of (asset class, quantity) pairs. An asset class is either "lovelace" or a token with its minting policy and token name delimited by dot (.). */
  native_assets?: any[][];
  /**
   * Human-readable description of the task requirements
   * @example "Complete the assigned module and submit proof."
   */
  project_content?: string;
}

export interface TasksAssessV2TxRequest {
  /**
   * Plain text alias. Any characters allowed.
   * @minLength 1
   * @maxLength 31
   * @example "JohnDoe"
   */
  alias: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  contributor_state_id: string;
  /**
   * Hash of a minting policy script.
   * @example "ff80aaaf03a273b8f5c558168dc0e2377eea810badbae6eceefc14ef"
   */
  project_id: string;
  /** An empty list is allowed. */
  task_decisions: ProjectOutcome[];
}

export interface TeacherAssignmentCommitmentItem {
  /** Off-chain content (nested) */
  content?: AssignmentCommitmentContent;
  /** Identifiers */
  course_id: string;
  /** Human-readable module code */
  course_module_code?: string;
  /** Hex-encoded on-chain content */
  on_chain_content?: string;
  /** On-chain student status (from course details) */
  on_chain_status?: string;
  slt_hash: string;
  /** Data source indicator */
  source: string;
  student_alias: string;
  submission_slot?: number;
  /** On-chain submission info */
  submission_tx?: string;
}

export interface TeacherAssignmentCommitmentsResponse {
  data: TeacherAssignmentCommitmentItem[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface TeacherDashboard {
  courses?: DashboardCourseSummary[];
  pending_reviews?: DashboardPendingReviewSummary[];
  total_pending_reviews?: number;
}

/** List of registered native asset tokens */
export interface TokenListResponse {
  data: TokenRegistryEntry[];
  /** Optional metadata for API responses */
  meta?: Meta;
}

export interface TokenRegistryEntry {
  /** @example "416e64616d696f546f6b656e" */
  asset_name: string;
  /** @example "AndamioToken" */
  asset_name_decoded: string;
  /** @example 6 */
  decimals?: number;
  /** @example "Andamio Token" */
  name?: string;
  /** @example "f4c9f9c4252d86702c2f4c2e49e6648873ca2ac01c8b5c76f2d4da5f" */
  policy_id: string;
  /** @example "f4c9f9c4252d86702c2f4c2e49e6648873ca2ac01c8b5c76f2d4da5f416e64616d696f546f6b656e" */
  subject: string;
  /** @example "ANDA" */
  ticker?: string;
}

export interface TokenResponse {
  expires_at: string;
  token: string;
}

export interface UnauthorizedErrorResponse {
  details?: string;
  /** @example "Unauthorized: Invalid or missing credentials." */
  message: string;
  /** @example 401 */
  status_code: number;
}

export interface UnprocessableEntityErrorResponse {
  details?: string;
  /** @example "Unprocessable Entity: Invalid request structure or data." */
  message: string;
  /** @example 422 */
  status_code: number;
}

export interface UnsignedTxResponse {
  unsigned_tx?: string;
}

export interface UnsignedTxResponseInitCourse {
  /** This is the hash of a minting policy script. */
  course_id?: string;
  unsigned_tx?: string;
}

export interface UnsignedTxResponseInitProject {
  /** This is the hash of a minting policy script. */
  project_id?: string;
  unsigned_tx?: string;
}

export interface UpdateAccessTokenAliasResponse {
  access_token_alias?: string;
}

export interface UpdateAssignmentCommitmentV2Request {
  course_id: string;
  course_module_code: string;
  /** Evidence is required. Andamio computes the evidence hash from it. */
  evidence: JSONMap;
}

export interface UpdateCourseRequest {
  category?: string;
  description?: string;
  image_url?: string;
  is_public?: boolean;
  title?: string;
  video_url?: string;
}

export interface UpdateModuleStatusRequest {
  course_id?: string;
  course_module_code?: string;
  /** Required when status = "APPROVED" */
  slt_hash?: string;
  status?: "DRAFT" | "APPROVED";
}

export interface UpdateModuleV2 {
  allowed_student_state_ids?: string[];
  prereq_credential_hashes?: string[];
  /** Hex-encoded hash of the module's SLT list, which is also its on-chain token name (exactly 64 characters). */
  slt_hash?: string;
}

export interface UpdateProjectRequest {
  category?: string;
  description?: string;
  image_url?: string;
  is_public?: boolean;
  title?: string;
  video_url?: string;
}

export interface UpdateTaskRequest {
  /** @example "Build a responsive login page" */
  content?: string;
  content_json?: Record<string, any>;
  /** @example "policy_xyz789" */
  contributor_state_id: string;
  /** @example "1735689600000" */
  expiration_time?: string;
  /** @example 0 */
  index: number;
  /** @example "5000000" */
  lovelace_amount?: string;
  /** @example "Build login page" */
  title?: string;
  tokens?: CreateTaskToken[];
}

/** List of valid transaction types that can be registered with the TX State Machine. */
export interface ValidTxTypesResponse {
  /**
   * List of valid transaction type strings
   * @example ["course_create","assignment_submit","access_token_mint"]
   */
  types?: string[];
}

/** Validates CIP-30/CIP-8 wallet signature and returns JWT token. */
export interface ValidateSignatureRequest {
  /**
   * Access token alias (e.g. 'falcon'). For CLI/agent headless login.
   * @example "falcon"
   */
  access_token_alias?: string;
  /**
   * Wallet address in bech32 or hex format
   * @example "addr_test1qq..."
   */
  address?: string;
  /** Full access token unit (policyId + hex-encoded name). For browser wallets. */
  andamio_access_token_unit?: string;
  /**
   * Session ID from /auth/login/session
   * @example "session-123"
   */
  id: string;
  /** CIP-30 wallet signature */
  signature: SignatureData;
  /** Wallet name for debugging */
  wallet_preference?: string;
}

/** Response when verification fails, containing error details. */
export interface VerificationFailureResponse {
  /**
   * Error is a machine-readable error code.
   * 	@example	session_expired
   */
  error?: string;
  /**
   * Message is a human-readable error description.
   * 	@example	The verification session has expired. Please start a new session.
   */
  message?: string;
  /**
   * Verified is always false for failure responses.
   * 	@example	false
   */
  verified?: boolean;
}
