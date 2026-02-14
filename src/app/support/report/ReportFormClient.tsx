"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";

export default function ReportFormClient() {
  const router = useRouter();
  
  // Basic fields
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState<string>("other");
  const [tags, setTags] = useState("");
  
  // Time & location
  const [happenedWhen, setHappenedWhen] = useState("");
  const [happenedWhenApprox, setHappenedWhenApprox] = useState("");
  const [happenedWhere, setHappenedWhere] = useState("");
  
  // People involved
  const [peopleInvolved, setPeopleInvolved] = useState("");
  const [witnesses, setWitnesses] = useState("");
  
  // Harm & urgency
  const [injuriesOrDamage, setInjuriesOrDamage] = useState("");
  const [immediateDanger, setImmediateDanger] = useState(false);
  
  // Actions taken
  const [contactedSomeoneAlready, setContactedSomeoneAlready] = useState("none");
  const [responseDetails, setResponseDetails] = useState("");
  
  // Reporter info
  const [anonymous, setAnonymous] = useState(true);
  const [linkToAccount, setLinkToAccount] = useState(false);
  
  // Contact & follow-up
  const [contactInfo, setContactInfo] = useState("");
  const [preferredContactMethod, setPreferredContactMethod] = useState("none");
  const [safeTimeToContact, setSafeTimeToContact] = useState("");
  
  // Attachments
  const [attachments, setAttachments] = useState<Array<{
    name: string;
    type: string;
    size: number;
    url: string;
  }>>([]);
  const [uploadingFile, setUploadingFile] = useState(false);
  
  // UI state
  const [error, setError] = useState<string | null>(null);
  const [isSubmitting, setIsSubmitting] = useState(false);

  async function handleFileUpload(event: React.ChangeEvent<HTMLInputElement>) {
    const file = event.target.files?.[0];
    if (!file) return;

    // Validate file size (10MB max)
    if (file.size > 10 * 1024 * 1024) {
      setError("File too large. Maximum size: 10MB");
      return;
    }

    setUploadingFile(true);
    setError(null);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const response = await fetch("/api/upload", {
        method: "POST",
        headers: {
          "x-anonymous-upload": "true", // Allow anonymous uploads for safety reports
        },
        body: formData,
      });

      if (!response.ok) {
        const json = await response.json().catch(() => ({}));
        throw new Error(json.error ?? "Failed to upload file");
      }

      const result = await response.json();
      
      setAttachments((prev) => [
        ...prev,
        {
          name: result.file.name,
          type: result.file.type,
          size: result.file.size,
          url: result.file.url,
        },
      ]);

      // Reset file input
      event.target.value = "";
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to upload file");
    } finally {
      setUploadingFile(false);
    }
  }

  function removeAttachment(index: number) {
    setAttachments((prev) => prev.filter((_, i) => i !== index));
  }

  async function handleSubmit(event: React.FormEvent<HTMLFormElement>) {
    event.preventDefault();
    setIsSubmitting(true);
    setError(null);

    const payload = {
      title: title.trim() || undefined,
      description: description.trim(),
      category,
      tags: tags.trim() ? tags.split(",").map((t) => t.trim()) : undefined,
      
      happenedWhen: happenedWhen || undefined,
      happenedWhenApprox: happenedWhenApprox.trim() || undefined,
      happenedWhere: happenedWhere.trim() || undefined,
      
      peopleInvolved: peopleInvolved.trim() || undefined,
      witnesses: witnesses.trim() || undefined,
      
      injuriesOrDamage: injuriesOrDamage.trim() || undefined,
      immediateDanger,
      
      contactedSomeoneAlready: contactedSomeoneAlready !== "none" ? contactedSomeoneAlready : undefined,
      responseDetails: responseDetails.trim() || undefined,
      
      anonymous,
      linkToAccount: anonymous ? false : linkToAccount,
      
      contactInfo: contactInfo.trim() || undefined,
      preferredContactMethod: preferredContactMethod !== "none" ? preferredContactMethod : undefined,
      safeTimeToContact: safeTimeToContact.trim() || undefined,
      
      attachments: attachments.length > 0 ? attachments : undefined,
    };

    const response = await fetch("/api/safety/report", {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });

    setIsSubmitting(false);

    if (!response.ok) {
      const json = await response.json().catch(() => ({}));
      setError(json.error ?? "Unable to submit report");
      return;
    }

    const json = await response.json();
    router.push(`/support/report/confirmation?ref=${json.reportId}`);
  }

  return (
    <div className="mx-auto w-full max-w-3xl rounded-2xl bg-white p-8 shadow-sm">
      <h1 className="text-2xl font-bold text-slate-900">Safety Report</h1>
      <p className="mt-2 text-sm text-slate-600">
        Share concerns safely and confidentially. You can report anonymously.
      </p>
      
      <form className="mt-6 grid gap-6" onSubmit={handleSubmit}>
        {/* Basic fields */}
        <fieldset className="rounded-xl border border-slate-200 p-4">
          <legend className="px-2 text-sm font-semibold text-slate-900">
            Incident Details
          </legend>
          
          <div className="mt-3 grid gap-4">
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Category <span className="text-rose-600">*</span>
              <select
                value={category}
                onChange={(e) => setCategory(e.target.value)}
                required
                className="rounded-md border border-slate-200 px-3 py-2"
              >
                <option value="other">Other</option>
                <option value="harassment">Harassment</option>
                <option value="abuse">Abuse</option>
                <option value="forced_marriage_risk">Forced Marriage Risk</option>
                <option value="trafficking_risk">Trafficking Risk</option>
                <option value="domestic_violence">Domestic Violence</option>
                <option value="online_exploitation">Online Exploitation</option>
              </select>
            </label>
            
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Tags (optional, comma-separated)
              <input
                value={tags}
                onChange={(e) => setTags(e.target.value)}
                placeholder="e.g., school, workplace, online"
                className="rounded-md border border-slate-200 px-3 py-2"
              />
            </label>
            
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Title (optional)
              <input
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Brief summary"
                className="rounded-md border border-slate-200 px-3 py-2"
              />
            </label>
            
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Describe what happened <span className="text-rose-600">*</span>
              <textarea
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                required
                rows={5}
                placeholder="Please describe the incident in as much detail as you feel comfortable sharing"
                className="rounded-md border border-slate-200 px-3 py-2"
              />
            </label>
          </div>
        </fieldset>

        {/* Time & location */}
        <fieldset className="rounded-xl border border-slate-200 p-4">
          <legend className="px-2 text-sm font-semibold text-slate-900">
            Time & Location (Optional)
          </legend>
          
          <div className="mt-3 grid gap-4">
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              When did this happen?
              <input
                type="datetime-local"
                value={happenedWhen}
                onChange={(e) => setHappenedWhen(e.target.value)}
                className="rounded-md border border-slate-200 px-3 py-2"
              />
            </label>
            
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Or approximate time
              <input
                value={happenedWhenApprox}
                onChange={(e) => setHappenedWhenApprox(e.target.value)}
                placeholder="e.g., last week, yesterday evening"
                className="rounded-md border border-slate-200 px-3 py-2"
              />
            </label>
            
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Where did this happen?
              <input
                value={happenedWhere}
                onChange={(e) => setHappenedWhere(e.target.value)}
                placeholder="General location (no GPS required)"
                className="rounded-md border border-slate-200 px-3 py-2"
              />
            </label>
          </div>
        </fieldset>

        {/* People involved */}
        <fieldset className="rounded-xl border border-slate-200 p-4">
          <legend className="px-2 text-sm font-semibold text-slate-900">
            People Involved (Optional)
          </legend>
          
          <div className="mt-3 grid gap-4">
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Who was involved?
              <textarea
                value={peopleInvolved}
                onChange={(e) => setPeopleInvolved(e.target.value)}
                rows={2}
                placeholder="Only share what you feel comfortable sharing"
                className="rounded-md border border-slate-200 px-3 py-2"
              />
            </label>
            
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Were there witnesses?
              <textarea
                value={witnesses}
                onChange={(e) => setWitnesses(e.target.value)}
                rows={2}
                placeholder="Anyone who saw or heard what happened"
                className="rounded-md border border-slate-200 px-3 py-2"
              />
            </label>
          </div>
        </fieldset>

        {/* Harm & urgency */}
        <fieldset className="rounded-xl border border-rose-100 bg-rose-50/30 p-4">
          <legend className="px-2 text-sm font-semibold text-slate-900">
            Harm & Urgency
          </legend>
          
          <div className="mt-3 grid gap-4">
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Were there any injuries or damage?
              <textarea
                value={injuriesOrDamage}
                onChange={(e) => setInjuriesOrDamage(e.target.value)}
                rows={2}
                placeholder="Physical, emotional, or property damage"
                className="rounded-md border border-slate-200 px-3 py-2"
              />
            </label>
            
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={immediateDanger}
                onChange={(e) => setImmediateDanger(e.target.checked)}
                className="h-4 w-4"
              />
              <span className="font-semibold">
                I or someone else is in immediate danger
              </span>
            </label>
            
            {immediateDanger && (
              <div className="rounded-lg border border-rose-200 bg-rose-50 p-3 text-sm text-rose-900">
                <p className="font-semibold">⚠️ Immediate danger detected</p>
                <p className="mt-1">
                  If you are in immediate danger, please call emergency services (911 or local emergency number) or contact a trusted adult immediately.
                </p>
              </div>
            )}
          </div>
        </fieldset>

        {/* Actions taken */}
        <fieldset className="rounded-xl border border-slate-200 p-4">
          <legend className="px-2 text-sm font-semibold text-slate-900">
            Actions Already Taken (Optional)
          </legend>
          
          <div className="mt-3 grid gap-4">
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Have you contacted anyone about this?
              <select
                value={contactedSomeoneAlready}
                onChange={(e) => setContactedSomeoneAlready(e.target.value)}
                className="rounded-md border border-slate-200 px-3 py-2"
              >
                <option value="none">No one yet</option>
                <option value="guardian">Guardian/Parent</option>
                <option value="mentor">Mentor</option>
                <option value="clinic">Clinic/Hospital</option>
                <option value="police">Police</option>
                <option value="other">Other</option>
              </select>
            </label>
            
            {contactedSomeoneAlready !== "none" && (
              <label className="flex flex-col gap-2 text-sm text-slate-700">
                What was their response?
                <textarea
                  value={responseDetails}
                  onChange={(e) => setResponseDetails(e.target.value)}
                  rows={2}
                  placeholder="Any response or action taken"
                  className="rounded-md border border-slate-200 px-3 py-2"
                />
              </label>
            )}
          </div>
        </fieldset>

        {/* Reporter info & contact */}
        <fieldset className="rounded-xl border border-slate-200 p-4">
          <legend className="px-2 text-sm font-semibold text-slate-900">
            Your Information
          </legend>
          
          <div className="mt-3 grid gap-4">
            <label className="flex items-center gap-2 text-sm text-slate-700">
              <input
                type="checkbox"
                checked={anonymous}
                onChange={(e) => setAnonymous(e.target.checked)}
                className="h-4 w-4"
              />
              <span className="font-semibold">Submit anonymously</span>
            </label>
            
            {!anonymous && (
              <label className="flex items-center gap-2 text-sm text-slate-700">
                <input
                  type="checkbox"
                  checked={linkToAccount}
                  onChange={(e) => setLinkToAccount(e.target.checked)}
                  className="h-4 w-4"
                />
                <span>Link this report to my account (if logged in)</span>
              </label>
            )}
            
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Contact info (optional)
              <input
                value={contactInfo}
                onChange={(e) => setContactInfo(e.target.value)}
                placeholder="Phone or email"
                className="rounded-md border border-slate-200 px-3 py-2"
              />
            </label>
            
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Preferred contact method
              <select
                value={preferredContactMethod}
                onChange={(e) => setPreferredContactMethod(e.target.value)}
                className="rounded-md border border-slate-200 px-3 py-2"
              >
                <option value="none">No preference</option>
                <option value="phone">Phone</option>
                <option value="email">Email</option>
              </select>
            </label>
            
            <label className="flex flex-col gap-2 text-sm text-slate-700">
              Safe time to contact
              <input
                value={safeTimeToContact}
                onChange={(e) => setSafeTimeToContact(e.target.value)}
                placeholder="e.g., weekday mornings, after 5 PM"
                className="rounded-md border border-slate-200 px-3 py-2"
              />
            </label>
          </div>
        </fieldset>

        {/* Attachments */}
        <fieldset className="rounded-xl border border-slate-200 p-4">
          <legend className="px-2 text-sm font-semibold text-slate-900">
            Attachments (Optional)
          </legend>
          
          <div className="mt-3 grid gap-4">
            <p className="text-xs text-slate-600">
              You can attach images, videos, PDFs, or documents (max 10MB per file)
            </p>
            
            {attachments.length > 0 && (
              <div className="space-y-2">
                {attachments.map((attachment, index) => (
                  <div
                    key={index}
                    className="flex items-center justify-between rounded-lg border border-slate-200 bg-slate-50 p-3"
                  >
                    <div className="flex items-center gap-3">
                      <div className="flex h-10 w-10 items-center justify-center rounded-lg bg-slate-200">
                        {attachment.type.startsWith("image/") ? (
                          <svg className="h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                          </svg>
                        ) : attachment.type === "application/pdf" ? (
                          <svg className="h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 21h10a2 2 0 002-2V9.414a1 1 0 00-.293-.707l-5.414-5.414A1 1 0 0012.586 3H7a2 2 0 00-2 2v14a2 2 0 002 2z" />
                          </svg>
                        ) : (
                          <svg className="h-5 w-5 text-slate-600" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15.172 7l-6.586 6.586a2 2 0 102.828 2.828l6.414-6.586a4 4 0 00-5.656-5.656l-6.415 6.585a6 6 0 108.486 8.486L20.5 13" />
                          </svg>
                        )}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-slate-900">{attachment.name}</p>
                        <p className="text-xs text-slate-500">
                          {(attachment.size / 1024).toFixed(1)} KB
                        </p>
                      </div>
                    </div>
                    <button
                      type="button"
                      onClick={() => removeAttachment(index)}
                      className="text-rose-600 hover:text-rose-700"
                    >
                      <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M6 18L18 6M6 6l12 12" />
                      </svg>
                    </button>
                  </div>
                ))}
              </div>
            )}
            
            <label className="flex cursor-pointer flex-col items-center justify-center rounded-lg border-2 border-dashed border-slate-300 bg-slate-50 px-6 py-8 transition-colors hover:border-slate-400 hover:bg-slate-100">
              <svg className="h-8 w-8 text-slate-400" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M7 16a4 4 0 01-.88-7.903A5 5 0 1115.9 6L16 6a5 5 0 011 9.9M15 13l-3-3m0 0l-3 3m3-3v12" />
              </svg>
              <p className="mt-2 text-sm font-medium text-slate-600">
                {uploadingFile ? "Uploading..." : "Click to upload or drag and drop"}
              </p>
              <p className="mt-1 text-xs text-slate-500">
                Images, videos, PDFs, or documents (max 10MB)
              </p>
              <input
                type="file"
                onChange={handleFileUpload}
                disabled={uploadingFile}
                accept="image/*,video/*,.pdf,.doc,.docx"
                className="hidden"
              />
            </label>
          </div>
        </fieldset>

        {error && <p className="text-sm text-rose-600">{error}</p>}
        
        <button
          type="submit"
          disabled={isSubmitting}
          className="w-full rounded-full bg-slate-900 px-6 py-3 text-sm font-semibold text-white hover:bg-slate-800 disabled:opacity-50"
        >
          {isSubmitting ? "Submitting..." : "Submit Report"}
        </button>
      </form>
    </div>
  );
}
