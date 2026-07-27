"use client";

import { useState } from "react";
import { Save, UserCircle } from "lucide-react";

import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { Select } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";
import { profileSchema } from "@/lib/schemas";

const concerns = ["Hairline", "Temples", "Frontal thinning", "Mid-scalp", "Crown", "Diffuse thinning", "Full baldness"];
const meds = ["Minoxidil", "Finasteride", "Dutasteride", "Ketoconazole shampoo", "PRP", "GFC", "Supplements", "None"];

export function ProfileForm() {
  const [saved, setSaved] = useState(false);
  const [error, setError] = useState<string | null>(null);

  function submit(formData: FormData) {
    const parsed = profileSchema.safeParse(Object.fromEntries(formData));
    if (!parsed.success) {
      setSaved(false);
      setError(parsed.error.issues[0]?.message ?? "Please complete the required fields.");
      return;
    }
    setError(null);
    setSaved(true);
  }

  return (
    <form
      onSubmit={(event) => {
        event.preventDefault();
        submit(new FormData(event.currentTarget));
      }}
      className="grid gap-5 xl:grid-cols-[1fr_0.8fr]"
    >
      <Card>
        <CardHeader>
          <Badge variant="teal">Registered profile</Badge>
          <CardTitle>Hair transplant planning profile</CardTitle>
          <CardDescription>Saved profiles can later connect to Supabase auth, storage, reports, clinic shortlists, and recovery tracking.</CardDescription>
        </CardHeader>
        <CardContent className="grid gap-4">
          <div className="grid gap-4 md:grid-cols-3">
            <label className="grid gap-2 text-sm text-muted-foreground">
              Name
              <Input name="name" defaultValue="Guest User" />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Age
              <Input name="age" type="number" defaultValue={32} />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Gender
              <Select name="gender" defaultValue="Male">
                <option>Male</option>
                <option>Female</option>
                <option>Other</option>
              </Select>
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-4">
            <label className="grid gap-2 text-sm text-muted-foreground">
              Country
              <Input name="country" defaultValue="India" />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              State
              <Input name="state" defaultValue="Telangana" />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              City
              <Input name="city" defaultValue="Hyderabad" />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Hair loss duration
              <Input name="duration" defaultValue="5 years" />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="grid gap-2 text-sm text-muted-foreground">
              Current concern
              <Select name="concern" defaultValue="Crown">
                {concerns.map((concern) => (
                  <option key={concern}>{concern}</option>
                ))}
              </Select>
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Current medication
              <Select name="medication" defaultValue="Minoxidil">
                {meds.map((medicine) => (
                  <option key={medicine}>{medicine}</option>
                ))}
              </Select>
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Family history
              <Select name="familyHistory" defaultValue="Yes">
                <option>Yes</option>
                <option>No</option>
                <option>Not sure</option>
              </Select>
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="grid gap-2 text-sm text-muted-foreground">
              Previous HT
              <Select name="previousHt" defaultValue="No">
                <option>Yes</option>
                <option>No</option>
              </Select>
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Previous PRP/GFC
              <Select name="previousPrp" defaultValue="No">
                <option>Yes</option>
                <option>No</option>
              </Select>
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Smoking/alcohol
              <Input name="lifestyle" defaultValue="Occasional / disclose to doctor" />
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-3">
            <label className="grid gap-2 text-sm text-muted-foreground">
              Budget range
              <Input name="budget" defaultValue="₹2L-₹5L" />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Preferred city/country
              <Input name="preferredLocation" defaultValue="Hyderabad / India" />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Planned timeline
              <Select name="timeline" defaultValue="3-6 months">
                <option>Immediately</option>
                <option>1-3 months</option>
                <option>3-6 months</option>
                <option>6-12 months</option>
                <option>Researching only</option>
              </Select>
            </label>
          </div>
          <div className="grid gap-4 md:grid-cols-2">
            <label className="grid gap-2 text-sm text-muted-foreground">
              Medical conditions
              <Textarea name="conditions" placeholder="Diabetes, hypertension, thyroid, autoimmune conditions, etc." />
            </label>
            <label className="grid gap-2 text-sm text-muted-foreground">
              Allergies and doctor notes
              <Textarea name="notes" placeholder="Questions for consultation, allergies, prior procedures, priorities." />
            </label>
          </div>
          {error ? <p className="rounded-lg border border-red-400/20 bg-red-500/10 p-3 text-sm text-red-100">{error}</p> : null}
          {saved ? <p className="rounded-lg border border-emerald/20 bg-emerald/10 p-3 text-sm text-emerald">Profile validated and ready to save when auth is connected.</p> : null}
          <Button className="w-full sm:w-fit">
            <Save />
            Save profile
          </Button>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle className="flex items-center gap-2">
            <UserCircle className="size-5 text-gold" />
            Account architecture
          </CardTitle>
          <CardDescription>Email/password auth is ready for Supabase integration. Google login is a placeholder until OAuth keys are configured.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-3">
          {[
            "Save profile and photos",
            "Save assessments and graft estimates",
            "Save clinic shortlist and comparison",
            "Download/share planning report",
            "Track medication and recovery progress",
            "Export data and request account deletion",
          ].map((item) => (
            <div key={item} className="rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
              {item}
            </div>
          ))}
        </CardContent>
      </Card>
    </form>
  );
}
