"use client";

import { useState } from "react";
import { Camera, RotateCcw, Trash2, UploadCloud } from "lucide-react";

import { DisclaimerBanner } from "@/components/disclaimer-banner";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Checkbox } from "@/components/ui/checkbox";
import { Select } from "@/components/ui/select";
import { assessmentViews, photoGuidance, qualityChecklist } from "@/lib/data";

export function PhotoUploadFlow() {
  const [files, setFiles] = useState<Record<string, string>>({});
  const [checks, setChecks] = useState<Record<string, boolean>>({
    "Lighting quality": true,
    "Angle correctness": true,
    "Scalp visibility": true,
  });

  const uploadedCount = Object.keys(files).length;

  return (
    <div className="grid gap-5 xl:grid-cols-[1fr_0.75fr]">
      <Card>
        <CardHeader>
          <Badge variant="gold">Sensitive photos</Badge>
          <CardTitle>Scalp photo upload</CardTitle>
          <CardDescription>
            Guest photos are temporary in this demo. Registered storage should use private Supabase buckets, signed URLs, delete controls, and audit logs.
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <DisclaimerBanner compact />
          <div className="grid gap-4 md:grid-cols-2">
            {assessmentViews.map((view) => (
              <div key={view} className="rounded-2xl border border-white/10 bg-white/[0.035] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <p className="font-medium text-white">{view}</p>
                    <p className="mt-1 text-xs text-muted-foreground">{files[view] ?? "No file selected"}</p>
                  </div>
                  <div className="grid size-10 place-items-center rounded-xl border border-teal/20 bg-teal/10 text-teal">
                    <Camera className="size-4" />
                  </div>
                </div>
                <div className="mt-4 flex flex-wrap gap-2">
                  <label className="inline-flex h-9 cursor-pointer items-center justify-center gap-2 rounded-lg bg-secondary px-3 text-sm font-semibold text-secondary-foreground shadow-glow">
                    <UploadCloud className="size-4" />
                    Upload
                    <input
                      type="file"
                      accept="image/*"
                      className="hidden"
                      onChange={(event) => {
                        const file = event.target.files?.[0];
                        if (file) setFiles((current) => ({ ...current, [view]: file.name }));
                      }}
                    />
                  </label>
                  <Button
                    type="button"
                    variant="outline"
                    size="sm"
                    onClick={() => {
                      setFiles((current) => {
                        const next = { ...current };
                        delete next[view];
                        return next;
                      });
                    }}
                  >
                    <Trash2 />
                    Delete
                  </Button>
                  <Button type="button" variant="ghost" size="sm">
                    <RotateCcw />
                    Retake
                  </Button>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      <div className="space-y-5">
        <Card>
          <CardHeader>
            <CardTitle>Photo readiness</CardTitle>
            <CardDescription>
              {uploadedCount}/{assessmentViews.length} views uploaded. Required views are front, temples, top, crown, and donor.
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid gap-2">
              {photoGuidance.map((item) => (
                <div key={item} className="rounded-lg border border-white/10 bg-white/[0.04] px-3 py-2 text-sm text-muted-foreground">
                  {item}
                </div>
              ))}
            </div>
          </CardContent>
        </Card>

        <Card>
          <CardHeader>
            <CardTitle>Quality checklist</CardTitle>
            <CardDescription>Blur detection is a placeholder until a real image-quality model is connected.</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3">
            <label className="grid gap-2 text-sm text-muted-foreground">
              Hair condition
              <Select defaultValue="Dry">
                <option>Dry</option>
                <option>Wet</option>
                <option>Oily</option>
              </Select>
            </label>
            {qualityChecklist.map((check) => (
              <label key={check} className="flex items-center gap-2 rounded-xl border border-white/10 bg-white/[0.04] p-3 text-sm text-muted-foreground">
                <Checkbox checked={Boolean(checks[check])} onChange={(event) => setChecks((current) => ({ ...current, [check]: event.target.checked }))} />
                {check}
              </label>
            ))}
            <Button className="w-full" variant="secondary">
              Continue to AI assessment
            </Button>
          </CardContent>
        </Card>
      </div>
    </div>
  );
}
