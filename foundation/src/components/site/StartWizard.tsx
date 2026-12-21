import { useState } from "react";
import { Link } from "@tanstack/react-router";
import { SiteLayout } from "@/components/site/SiteLayout";
import { StepIndicator } from "@/components/site/StepIndicator";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Checkbox } from "@/components/ui/checkbox";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Slider } from "@/components/ui/slider";
import {
  RadioGroup,
  RadioGroupItem,
} from "@/components/ui/radio-group";
import { CheckCircle2, ImagePlus, Trash2, Upload } from "lucide-react";
import { wizardCategoryOptions } from "@/data/mockData";

const STEPS = ["Your Info", "Your Story", "Goal", "Media", "Review"];

export type WizardVariant = "yourself" | "family" | "business";

interface State {
  firstName: string;
  lastName: string;
  email: string;
  phone: string;
  city: string;
  // yourself
  raisingFor: "Myself" | "My Pet" | "Personal Project" | "";
  // family
  beneficiaryName: string;
  relationship: string;
  // business
  orgName: string;
  ein: string;
  role: string;
  // story
  title: string;
  blocks: { type: "paragraph" | "image"; value: string }[];
  category: string;
  // goal
  amount: number;
  customAmount: string;
  duration: string;
  // media
  cover: string;
  additional: string[];
  videoUrl: string;
  // review
  agreeTerms: boolean;
}

const initial: State = {
  firstName: "", lastName: "", email: "", phone: "", city: "",
  raisingFor: "",
  beneficiaryName: "", relationship: "",
  orgName: "", ein: "", role: "",
  title: "", blocks: [{ type: "paragraph", value: "" }], category: "",
  amount: 5000, customAmount: "", duration: "30",
  cover: "", additional: [], videoUrl: "",
  agreeTerms: false,
};

export function StartWizard({ variant, heading }: { variant: WizardVariant; heading: string }) {
  const [step, setStep] = useState(0);
  const [state, setState] = useState<State>(initial);
  const [done, setDone] = useState(false);
  const [errors, setErrors] = useState<string[]>([]);

  const set = <K extends keyof State>(k: K, v: State[K]) => setState((s) => ({ ...s, [k]: v }));

  function validate(): string[] {
    const e: string[] = [];
    if (step === 0) {
      if (!state.firstName) e.push("First name is required.");
      if (!state.lastName) e.push("Last name is required.");
      if (!state.email) e.push("Email is required.");
      if (variant === "yourself" && !state.raisingFor) e.push("Please tell us who this is for.");
      if (variant === "family" && (!state.beneficiaryName || !state.relationship)) e.push("Please add the beneficiary information.");
      if (variant === "business" && (!state.orgName || !state.ein || !state.role)) e.push("Please add the organization details.");
    }
    if (step === 1) {
      if (!state.title || state.title.length > 70) e.push("Title is required and must be under 70 characters.");
      if (!state.category) e.push("Please choose a category.");
      if (!state.blocks.some((b) => b.type === "paragraph" && b.value.trim().length > 0)) e.push("Please write your story.");
    }
    if (step === 2) {
      const amt = state.customAmount ? Number(state.customAmount) : state.amount;
      if (!amt || amt < 100) e.push("Goal must be at least $100.");
      if (!state.duration) e.push("Please choose a duration.");
    }
    if (step === 3) {
      if (!state.cover) e.push("A cover photo is required.");
    }
    if (step === 4) {
      if (!state.agreeTerms) e.push("Please accept the terms to continue.");
    }
    return e;
  }

  function next() {
    const e = validate();
    setErrors(e);
    if (e.length === 0) {
      if (step === STEPS.length - 1) setDone(true);
      else setStep(step + 1);
    }
  }

  function addBlock(type: "paragraph" | "image") {
    set("blocks", [...state.blocks, { type, value: "" }]);
  }

  function updateBlock(i: number, value: string) {
    set("blocks", state.blocks.map((b, idx) => (idx === i ? { ...b, value } : b)));
  }

  function removeBlock(i: number) {
    set("blocks", state.blocks.filter((_, idx) => idx !== i));
  }

  function handleFile(file: File | undefined, target: "cover" | "additional") {
    if (!file) return;
    const url = URL.createObjectURL(file);
    if (target === "cover") set("cover", url);
    else if (state.additional.length < 5) set("additional", [...state.additional, url]);
  }

  if (done) {
    return (
      <SiteLayout>
        <section className="mx-auto max-w-2xl px-4 py-24 text-center sm:px-6">
          <div className="mx-auto flex h-20 w-20 items-center justify-center rounded-full bg-success/15 text-success">
            <CheckCircle2 className="h-10 w-10" />
          </div>
          <h1 className="mt-6 text-3xl font-bold text-navy">Your campaign details are ready</h1>
          <p className="mt-4 text-muted-foreground">
            Your details are prepared on this page only. Contact us to request a campaign; this form has not sent your details.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button asChild><Link to="/">Back to Home</Link></Button>
            <Button asChild variant="outline"><Link to="/campaigns">View Campaigns</Link></Button>
          </div>
        </section>
      </SiteLayout>
    );
  }

  return (
    <SiteLayout>
      <section className="mx-auto max-w-3xl px-4 py-12 sm:px-6">
        <h1 className="text-3xl font-bold text-navy sm:text-4xl">{heading}</h1>
        <p className="mt-2 text-sm text-muted-foreground">Contact us about starting a campaign.</p>

        <div className="mt-8">
          <StepIndicator steps={STEPS} current={step} />
        </div>

        {errors.length > 0 && (
          <div className="mt-6 rounded-xl border border-destructive/30 bg-destructive/5 p-4 text-sm text-destructive">
            <ul className="list-disc pl-5">{errors.map((e) => <li key={e}>{e}</li>)}</ul>
          </div>
        )}

        <div className="mt-8 rounded-2xl border bg-card p-6 shadow-soft sm:p-8">
          {step === 0 && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-navy">Tell us about you</h2>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="First name *"><Input value={state.firstName} onChange={(e) => set("firstName", e.target.value)} /></Field>
                <Field label="Last name *"><Input value={state.lastName} onChange={(e) => set("lastName", e.target.value)} /></Field>
              </div>
              <Field label="Email *" helper="Campaign updates will be sent here.">
                <Input type="email" value={state.email} onChange={(e) => set("email", e.target.value)} />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Phone"><Input value={state.phone} onChange={(e) => set("phone", e.target.value)} /></Field>
                <Field label="City / State"><Input value={state.city} onChange={(e) => set("city", e.target.value)} /></Field>
              </div>

              {variant === "yourself" && (
                <Field label="Who is this campaign for? *">
                  <RadioGroup value={state.raisingFor} onValueChange={(v) => set("raisingFor", v as State["raisingFor"])}>
                    {(["Myself", "My Pet", "Personal Project"] as const).map((v) => (
                      <label key={v} className="flex cursor-pointer items-center gap-2 rounded-lg border p-3 hover:border-primary/50">
                        <RadioGroupItem value={v} /> {v}
                      </label>
                    ))}
                  </RadioGroup>
                </Field>
              )}

              {variant === "family" && (
                <div className="grid gap-4 sm:grid-cols-2">
                  <Field label="Beneficiary name *"><Input value={state.beneficiaryName} onChange={(e) => set("beneficiaryName", e.target.value)} /></Field>
                  <Field label="Relationship to you *"><Input placeholder="e.g. Sister, Friend" value={state.relationship} onChange={(e) => set("relationship", e.target.value)} /></Field>
                </div>
              )}

              {variant === "business" && (
                <div className="space-y-4">
                  <Field label="Organization name *"><Input value={state.orgName} onChange={(e) => set("orgName", e.target.value)} /></Field>
                  <div className="grid gap-4 sm:grid-cols-2">
                    <Field label="EIN / Registration number *"><Input value={state.ein} onChange={(e) => set("ein", e.target.value)} /></Field>
                    <Field label="Your role *"><Input value={state.role} onChange={(e) => set("role", e.target.value)} /></Field>
                  </div>
                </div>
              )}
            </div>
          )}

          {step === 1 && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-navy">Tell your story</h2>
              <Field label="Campaign title *" helper={`Keep it clear, under 70 characters. (${state.title.length}/70)`}>
                <Input value={state.title} onChange={(e) => set("title", e.target.value.slice(0, 70))} />
              </Field>
              <Field label="Category *">
                <Select value={state.category} onValueChange={(v) => set("category", v)}>
                  <SelectTrigger><SelectValue placeholder="Choose one" /></SelectTrigger>
                  <SelectContent>
                    {wizardCategoryOptions.map((c) => <SelectItem key={c} value={c}>{c}</SelectItem>)}
                  </SelectContent>
                </Select>
              </Field>
              <div>
                <Label>Your story</Label>
                <div className="mt-2 space-y-3">
                  {state.blocks.map((b, i) => (
                    <div key={i} className="rounded-lg border bg-background p-3">
                      <div className="mb-2 flex items-center justify-between text-xs font-semibold text-muted-foreground">
                        <span>{b.type === "paragraph" ? "Paragraph" : "Image URL"}</span>
                        {state.blocks.length > 1 && (
                          <button onClick={() => removeBlock(i)} className="text-destructive"><Trash2 className="h-3.5 w-3.5" /></button>
                        )}
                      </div>
                      {b.type === "paragraph" ? (
                        <Textarea rows={4} value={b.value} onChange={(e) => updateBlock(i, e.target.value)} placeholder="Write from the heart..." />
                      ) : (
                        <Input value={b.value} onChange={(e) => updateBlock(i, e.target.value)} placeholder="https://..." />
                      )}
                    </div>
                  ))}
                </div>
                <div className="mt-3 flex gap-2">
                  <Button type="button" variant="outline" size="sm" onClick={() => addBlock("paragraph")}>+ Paragraph</Button>
                  <Button type="button" variant="outline" size="sm" onClick={() => addBlock("image")}>+ Image</Button>
                </div>
              </div>
            </div>
          )}

          {step === 2 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-navy">Set your goal</h2>
              <p className="text-sm text-muted-foreground">Aim for a realistic starting goal — you can raise it later. Most successful campaigns start focused.</p>
              <div>
                <Label>Goal amount</Label>
                <div className="mt-4">
                  <Slider
                    min={500}
                    max={50000}
                    step={100}
                    value={[state.amount]}
                    onValueChange={([v]) => { set("amount", v); set("customAmount", ""); }}
                  />
                  <div className="mt-3 flex items-center justify-between">
                    <div className="text-2xl font-bold text-navy">${(state.customAmount ? Number(state.customAmount) : state.amount).toLocaleString("en-US")}</div>
                    <Input
                      className="w-40"
                      type="number"
                      min={100}
                      placeholder="Custom"
                      value={state.customAmount}
                      onChange={(e) => set("customAmount", e.target.value)}
                    />
                  </div>
                </div>
              </div>
              <Field label="Campaign duration">
                <RadioGroup value={state.duration} onValueChange={(v) => set("duration", v)} className="grid grid-cols-2 gap-2 sm:grid-cols-4">
                  {[
                    { v: "15", l: "15 days" },
                    { v: "30", l: "30 days" },
                    { v: "60", l: "60 days" },
                    { v: "none", l: "No limit" },
                  ].map((o) => (
                    <label key={o.v} className={`cursor-pointer rounded-lg border p-3 text-sm font-medium ${state.duration === o.v ? "border-primary bg-primary-soft text-navy" : "hover:border-primary/50"}`}>
                      <RadioGroupItem className="hidden" value={o.v} />
                      {o.l}
                    </label>
                  ))}
                </RadioGroup>
              </Field>
            </div>
          )}

          {step === 3 && (
            <div className="space-y-6">
              <h2 className="text-xl font-semibold text-navy">Add photos and video</h2>
              <div>
                <Label>Cover photo * <span className="text-xs font-normal text-muted-foreground">(JPG/PNG/GIF, max 10 MB, recommended 1200×630)</span></Label>
                <label className="mt-2 flex aspect-[16/8] cursor-pointer flex-col items-center justify-center gap-2 overflow-hidden rounded-2xl border-2 border-dashed bg-background transition-colors hover:border-primary/50">
                  {state.cover ? (
                    <img src={state.cover} alt="cover" className="h-full w-full object-cover" />
                  ) : (
                    <div className="text-center text-muted-foreground">
                      <Upload className="mx-auto h-8 w-8" />
                      <div className="mt-2 text-sm font-medium">Drag & drop or click to upload</div>
                    </div>
                  )}
                  <input type="file" accept="image/*" hidden onChange={(e) => handleFile(e.target.files?.[0], "cover")} />
                </label>
              </div>
              <div>
                <Label>Additional photos <span className="text-xs font-normal text-muted-foreground">(up to 5)</span></Label>
                <div className="mt-2 grid grid-cols-2 gap-3 sm:grid-cols-5">
                  {state.additional.map((u, i) => (
                    <div key={i} className="relative aspect-square overflow-hidden rounded-lg border">
                      <img src={u} alt="" className="h-full w-full object-cover" />
                      <button
                        onClick={() => set("additional", state.additional.filter((_, idx) => idx !== i))}
                        className="absolute right-1 top-1 rounded-full bg-white/90 p-1 text-destructive shadow"
                      ><Trash2 className="h-3.5 w-3.5" /></button>
                    </div>
                  ))}
                  {state.additional.length < 5 && (
                    <label className="flex aspect-square cursor-pointer items-center justify-center rounded-lg border-2 border-dashed bg-background text-muted-foreground hover:border-primary/50">
                      <ImagePlus className="h-6 w-6" />
                      <input type="file" accept="image/*" hidden onChange={(e) => handleFile(e.target.files?.[0], "additional")} />
                    </label>
                  )}
                </div>
              </div>
              <Field label="Video URL (optional)" helper="YouTube or Vimeo">
                <Input value={state.videoUrl} onChange={(e) => set("videoUrl", e.target.value)} placeholder="https://youtube.com/..." />
              </Field>
            </div>
          )}

          {step === 4 && (
            <div className="space-y-5">
              <h2 className="text-xl font-semibold text-navy">Review & launch</h2>
              <ReviewRow label="Organizer" value={`${state.firstName} ${state.lastName} · ${state.email}`} />
              <ReviewRow label="Title" value={state.title} />
              <ReviewRow label="Category" value={state.category} />
              <ReviewRow label="Goal" value={`$${(state.customAmount ? Number(state.customAmount) : state.amount).toLocaleString("en-US")}`} />
              <ReviewRow label="Duration" value={state.duration === "none" ? "No limit" : `${state.duration} days`} />
              <ReviewRow label="Cover photo" value={state.cover ? "Uploaded" : "Missing"} />

              <label className="flex items-start gap-3 rounded-xl border bg-background p-4 text-sm">
                <Checkbox checked={state.agreeTerms} onCheckedChange={(v) => set("agreeTerms", v === true)} className="mt-0.5" />
                <span>
                  I agree to the <Link to="/terms" className="text-highlight underline">Terms of Service</Link> and confirm that the information provided is accurate and truthful. I understand that this campaign will be reviewed by Bright Haven Foundation before going live.
                </span>
              </label>
            </div>
          )}

          <div className="mt-8 flex items-center justify-between border-t pt-6">
            <Button variant="outline" onClick={() => setStep(Math.max(0, step - 1))} disabled={step === 0}>Back</Button>
            <Button onClick={next}>{step === STEPS.length - 1 ? "Launch My Campaign" : "Continue"}</Button>
          </div>
        </div>
      </section>
    </SiteLayout>
  );
}

function Field({ label, helper, children }: { label: string; helper?: string; children: React.ReactNode }) {
  return (
    <div>
      <Label>{label}</Label>
      <div className="mt-1.5">{children}</div>
      {helper && <p className="mt-1.5 text-xs text-muted-foreground">{helper}</p>}
    </div>
  );
}

function ReviewRow({ label, value }: { label: string; value: string }) {
  return (
    <div className="flex items-baseline justify-between gap-4 border-b py-2 text-sm">
      <span className="text-muted-foreground">{label}</span>
      <span className="text-right font-medium text-navy">{value || "—"}</span>
    </div>
  );
}
