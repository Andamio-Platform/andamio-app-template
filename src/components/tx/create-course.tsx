/**
 * CreateCourse Transaction Component (V2 - Gateway Auto-Confirmation)
 *
 * UI for creating a new Andamio Course on-chain.
 * Uses INSTANCE_COURSE_CREATE transaction with gateway auto-confirmation.
 *
 * ## TX Lifecycle
 *
 * 1. User enters title and optional teachers, clicks "Create Course"
 * 2. `useTransaction` builds, signs, submits, and registers TX
 * 3. `useTxStream` watches gateway for confirmation status
 * 4. When status is "updated" (or a stalled "confirmed"), the course is on
 *    chain: the component creates the course record through owner register,
 *    and on 409 (record already exists) updates its title instead
 * 5. On success the UI shows a success toast and calls onSuccess. If register
 *    and update both fail, a warning toast links to the course page, where the
 *    `RegisterCourse` card finishes registration; onSuccess still runs
 *
 * @see ~/hooks/tx/use-transaction.ts
 * @see ~/hooks/tx/use-tx-stream.ts
 */

"use client";

import { useState, useEffect, useRef } from "react";
import { useRouter } from "next/navigation";
import { useWallet } from "~/components/providers/wallet-provider";
import { useAndamioAuth } from "~/hooks/auth/use-andamio-auth";
import { useTransaction } from "~/hooks/tx/use-transaction";
import { useTxStream } from "~/hooks/tx/use-tx-stream";
import { useRegisterCourse, useUpdateCourse } from "~/hooks/api";
import { TransactionButton } from "./transaction-button";
import { TransactionStatus } from "./transaction-status";
import { parseTxErrorMessage } from "~/lib/tx-error-messages";
import {
  AndamioCard,
  AndamioCardContent,
  AndamioCardDescription,
  AndamioCardHeader,
  AndamioCardTitle,
} from "~/components/andamio/andamio-card";
import { AndamioInput } from "~/components/andamio/andamio-input";
import { AndamioLabel } from "~/components/andamio/andamio-label";
import { AndamioAlert, AndamioAlertDescription } from "~/components/andamio/andamio-alert";
import { AndamioText } from "~/components/andamio/andamio-text";
import { CourseIcon, TeacherIcon, AlertIcon, LoadingIcon, SuccessIcon } from "~/components/icons";
import { toast } from "sonner";
import { TRANSACTION_UI } from "~/config/transaction-ui";

export interface CreateCourseProps {
  /**
   * Callback fired when course is successfully created
   * @param courseId - The course NFT policy ID returned by the API
   */
  onSuccess?: (courseId: string) => void | Promise<void>;
}

/**
 * CreateCourse - Full UI for creating a course on-chain (V2)
 *
 * Uses useTransaction with gateway auto-confirmation.
 *
 * @example
 * ```tsx
 * <CreateCourse onSuccess={(policyId) => router.push(`/studio/course/${policyId}`)} />
 * ```
 */
export function CreateCourse({ onSuccess }: CreateCourseProps) {
  const router = useRouter();
  const { user, isAuthenticated } = useAndamioAuth();
  const { wallet, connected } = useWallet();
  const { state, result, error, execute, reset } = useTransaction();
  const registerCourse = useRegisterCourse();
  const updateCourse = useUpdateCourse();

  const [initiatorData, setInitiatorData] = useState<{ used_addresses: string[]; change_address: string } | null>(null);
  const [title, setTitle] = useState("");
  const [courseId, setCourseId] = useState<string | null>(null);

  // Use ref to avoid stale closure in onComplete callback
  // (matches pattern from create-course-dialog.tsx)
  const courseIdRef = useRef<string | null>(null);
  useEffect(() => {
    courseIdRef.current = courseId;
  }, [courseId]);
  const hasRegisteredRef = useRef(false);

  /**
   * Create the course record: owner register, or owner update on 409 (the
   * record already exists). Returns whether either succeeded.
   */
  const registerCourseRecord = async (id: string, courseTitle: string): Promise<boolean> => {
    try {
      await registerCourse.mutateAsync({ courseId: id, title: courseTitle });
      return true;
    } catch (err) {
      const registerError = err as Error & { status?: number };
      if (registerError.status !== 409) {
        console.error("[CreateCourse] Registration failed:", err);
        return false;
      }
      try {
        await updateCourse.mutateAsync({ courseId: id, data: { title: courseTitle } });
        return true;
      } catch (updateErr) {
        console.error("[CreateCourse] Update failed:", updateErr);
        return false;
      }
    }
  };

  // Watch for gateway confirmation after TX submission
  const { status: txStatus, isSuccess: txConfirmed, isFailed: txFailed } = useTxStream(
    result?.requiresDBUpdate ? result.txHash : null,
    {
      onComplete: (status) => {
        // onComplete fires on terminal states only, so "confirmed" here is a
        // stalled confirmation: the course is on chain either way.
        if (status.state === "updated" || status.state === "confirmed") {
          if (hasRegisteredRef.current) return;
          hasRegisteredRef.current = true;
          const id = courseIdRef.current;
          if (!id) {
            // The build response carried no course_id, so there is nothing to
            // register against; the course is on chain all the same.
            toast.warning("Course Created (Registration Pending)", {
              description: "Course is on-chain. Find it in the studio to finish registration.",
            });
            return;
          }
          const courseTitle = title.trim();

          void (async () => {
            const registered = await registerCourseRecord(id, courseTitle);
            if (registered) {
              toast.success("Course Created!", {
                description: `"${courseTitle}" is now live`,
              });
            } else {
              toast.warning("Course Created (Registration Pending)", {
                description: "Course is on-chain. Open it to finish registration.",
                action: {
                  label: "Open Course",
                  onClick: () => router.push(`/studio/course/${id}`),
                },
              });
            }
            await onSuccess?.(id);
          })();
        } else if (status.state === "failed" || status.state === "expired") {
          toast.error("Course Creation Failed", {
            description: status.last_error ?? "Please try again or contact support.",
          });
        }
      },
    }
  );

  // Fetch wallet addresses when wallet is connected
  useEffect(() => {
    const fetchWalletData = async () => {
      if (!wallet || !connected) {
        setInitiatorData(null);
        return;
      }

      try {
        const changeAddress = await wallet.getChangeAddress();
        let usedAddresses: string[];
        try {
          usedAddresses = await wallet.getUsedAddresses();
        } catch {
          usedAddresses = [changeAddress];
        }
        setInitiatorData({
          used_addresses: usedAddresses,
          change_address: changeAddress,
        });
      } catch (err) {
        console.error("Failed to fetch wallet data:", err);
        setInitiatorData(null);
      }
    };

    void fetchWalletData();
  }, [wallet, connected]);

  const ui = TRANSACTION_UI.INSTANCE_COURSE_CREATE;

  const handleCreateCourse = async () => {
    if (!user?.accessTokenAlias || !initiatorData || !title.trim()) {
      return;
    }

    hasRegisteredRef.current = false;
    setCourseId(null);
    courseIdRef.current = null;

    // Gateway enforces single teacher (owner) at creation time.
    // Use /v2/tx/course/owner/teachers/manage to add more teachers after creation.
    await execute({
      txType: "INSTANCE_COURSE_CREATE",
      params: {
        alias: user.accessTokenAlias,
        teachers: [user.accessTokenAlias],
        initiator_data: initiatorData,
      },
      onSuccess: (txResult) => {
        console.log("[CreateCourse] TX submitted successfully!", txResult);

        // Extract course_id from the API response; owner register uses it
        const extractedCourseId = txResult.apiResponse?.course_id as string | undefined;
        if (extractedCourseId) {
          setCourseId(extractedCourseId);
        }
      },
      onError: (txError) => {
        console.error("[CreateCourse] Error:", txError);
      },
    });
  };

  // Check requirements
  const hasAccessToken = !!user?.accessTokenAlias;
  const hasInitiatorData = !!initiatorData;
  const hasTitle = title.trim().length > 0;
  const canCreate = hasAccessToken && hasInitiatorData && hasTitle;

  if (!isAuthenticated || !user) {
    return null;
  }

  return (
    <AndamioCard>
      <AndamioCardHeader className="pb-3">
        <div className="flex items-center gap-3">
          <div className="flex h-10 w-10 items-center justify-center rounded-full bg-primary/10">
            <CourseIcon className="h-5 w-5 text-primary" />
          </div>
          <div className="flex-1">
            <AndamioCardTitle>{ui.title}</AndamioCardTitle>
            <AndamioCardDescription>
              Mint a Course NFT to start managing learners on-chain
            </AndamioCardDescription>
          </div>
        </div>
      </AndamioCardHeader>
      <AndamioCardContent className="space-y-4">
        {/* Requirements Check */}
        {!hasAccessToken && (
          <AndamioAlert variant="destructive">
            <AlertIcon className="h-4 w-4" />
            <AndamioAlertDescription>
              You need an Access Token to create a course. Mint one first!
            </AndamioAlertDescription>
          </AndamioAlert>
        )}

        {hasAccessToken && !hasInitiatorData && (
          <AndamioAlert>
            <AlertIcon className="h-4 w-4" />
            <AndamioAlertDescription>
              Loading wallet data... Please ensure your wallet is connected.
            </AndamioAlertDescription>
          </AndamioAlert>
        )}

        {/* Course Creator Info */}
        {hasAccessToken && (
          <div className="flex items-center gap-2 text-sm text-muted-foreground">
            <TeacherIcon className="h-4 w-4" />
            <span>Creating as</span>
            <code className="rounded bg-muted px-1.5 py-0.5 font-mono text-foreground">
              {user.accessTokenAlias}
            </code>
          </div>
        )}

        {/* Course Title Input */}
        {hasAccessToken && hasInitiatorData && (
          <div className="space-y-2">
            <AndamioLabel htmlFor="title">
              Course Title <span className="text-destructive">*</span>
            </AndamioLabel>
            <AndamioInput
              id="title"
              type="text"
              placeholder="Introduction to Cardano Development"
              value={title}
              onChange={(e) => setTitle(e.target.value)}
              disabled={state !== "idle" && state !== "error"}
              maxLength={200}
            />
            <AndamioText variant="small" className="text-xs">
              The display name shown to learners. You can update this later.
            </AndamioText>
          </div>
        )}

        {/* Transaction Status - Only show during processing, not when showing gateway confirmation */}
        {state !== "idle" && !txConfirmed && !(state === "success" && result?.requiresDBUpdate) && (
          <TransactionStatus
            state={state}
            result={result}
            error={parseTxErrorMessage(error?.message)}
            onRetry={() => reset()}
            messages={{
              success: "Transaction submitted! Waiting for confirmation...",
            }}
          />
        )}

        {/* Gateway Confirmation Status */}
        {state === "success" && result?.requiresDBUpdate && !txConfirmed && !txFailed && (
          <div className="rounded-sm border bg-muted/30 p-4">
            <div className="flex items-center gap-3">
              <LoadingIcon className="h-5 w-5 animate-spin text-secondary" />
              <div className="flex-1">
                <AndamioText className="font-medium">Confirming on blockchain...</AndamioText>
                <AndamioText variant="small" className="text-xs">
                  {txStatus?.state === "pending" && "Waiting for block confirmation"}
                  {txStatus?.state === "confirmed" && "Processing database updates"}
                  {!txStatus && "Registering transaction..."}
                </AndamioText>
                <AndamioText variant="small" className="text-xs text-muted-foreground">
                  This usually takes 20–60 seconds.
                </AndamioText>
              </div>
            </div>
          </div>
        )}

        {/* Success */}
        {txConfirmed && (
          <div className="rounded-sm border border-primary/30 bg-primary/5 p-4">
            <div className="flex items-center gap-3">
              <SuccessIcon className="h-5 w-5 text-primary" />
              <div className="flex-1">
                <AndamioText className="font-medium text-primary">
                  Course Created!
                </AndamioText>
                <AndamioText variant="small" className="text-xs">
                  &quot;{title}&quot; is now live on-chain.
                </AndamioText>
              </div>
            </div>
          </div>
        )}

        {/* Create Button - Hide after success */}
        {state !== "success" && !txConfirmed && canCreate && (
          <TransactionButton
            txState={state}
            onClick={handleCreateCourse}
            disabled={!canCreate}
            stateText={{
              idle: ui.buttonText,
              fetching: "Preparing Transaction...",
              signing: "Sign in Wallet",
              submitting: "Creating on Blockchain...",
            }}
            className="w-full"
          />
        )}
      </AndamioCardContent>
    </AndamioCard>
  );
}
