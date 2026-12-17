import { useState } from 'react';
import { BookOpen, Eye, EyeOff, Loader2 } from 'lucide-react';
import { toast } from 'sonner';
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from '@/components/ui/card';
import { Badge } from '@/components/ui/badge';
import { Label } from '@/components/ui/label';
import { api } from '@/lib/api';
import { isTestPrepHidden } from '@/lib/constants';
import { useInvalidate } from '@/hooks/useStudents';

interface HomeworkSettingsCardProps {
  settings: Record<string, string>;
  onUpdated?: () => void;
}

export function HomeworkSettingsCard({ settings, onUpdated }: HomeworkSettingsCardProps) {
  const { invalidate } = useInvalidate();
  const [saving, setSaving] = useState(false);

  const hideTestPrep = isTestPrepHidden(settings);

  const handleToggle = async () => {
    if (saving) return;
    const nextHidden = !hideTestPrep;
    setSaving(true);
    try {
      await api.updateSettings({ hideTestPrep: nextHidden ? 'true' : 'false' });
      invalidate('settings');
      onUpdated?.();
      toast.success(
        nextHidden
          ? 'Test Prep is now hidden across the Homework section'
          : 'Test Prep is now visible across the Homework section'
      );
    } catch {
      toast.error('Failed to update Homework setting');
    } finally {
      setSaving(false);
    }
  };

  return (
    <Card className="border border-border bg-card/45 backdrop-blur-md overflow-hidden">
      <CardHeader className="pb-3">
        <CardTitle className="flex items-center gap-2 text-base text-foreground font-bold">
          <div className="p-1.5 rounded-lg bg-gradient-to-br from-amber-500/15 to-orange-500/15 dark:from-amber-400/20 dark:to-orange-400/20">
            <BookOpen className="size-4 text-amber-600 dark:text-amber-400" />
          </div>
          Homework Tracking Settings
        </CardTitle>
        <CardDescription className="text-xs leading-relaxed">
          Control which evaluation tracks appear in the Home Work Report module.
        </CardDescription>
      </CardHeader>
      <CardContent>
        <div className="flex items-center justify-between gap-4 rounded-xl border bg-background/60 p-3.5 sm:p-4">
          <div className="space-y-1 min-w-0">
            <div className="flex items-center gap-2 flex-wrap">
              <Label
                htmlFor="hide-test-prep-toggle"
                className="text-sm font-semibold text-foreground cursor-pointer"
              >
                Hide Test Prep Option
              </Label>
              <Badge
                variant={hideTestPrep ? 'default' : 'secondary'}
                className={
                  hideTestPrep
                    ? 'text-[10px] px-2 py-0.5 gap-1 bg-amber-600 hover:bg-amber-600 text-white'
                    : 'text-[10px] px-2 py-0.5 gap-1'
                }
              >
                {hideTestPrep ? (
                  <>
                    <EyeOff className="h-3 w-3" />
                    Hidden (ON)
                  </>
                ) : (
                  <>
                    <Eye className="h-3 w-3" />
                    Visible (OFF)
                  </>
                )}
              </Badge>
            </div>
            <p className="text-xs text-muted-foreground leading-relaxed">
              When turned ON, Test Preparation columns, tabs, report tracks, and PDF sheets are hidden across the entire Homework section. Previously saved records stay safely stored.
            </p>
          </div>

          <button
            id="hide-test-prep-toggle"
            type="button"
            role="switch"
            aria-checked={hideTestPrep}
            aria-label="Hide Test Prep Option"
            disabled={saving}
            onClick={handleToggle}
            className={`relative inline-flex h-6 w-11 shrink-0 cursor-pointer items-center rounded-full border-2 border-transparent transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-ring focus-visible:ring-offset-2 focus-visible:ring-offset-background disabled:cursor-not-allowed disabled:opacity-50 ${
              hideTestPrep ? 'bg-primary' : 'bg-input'
            }`}
          >
            <span
              className={`pointer-events-none flex h-5 w-5 items-center justify-center rounded-full bg-background shadow-lg ring-0 transition-transform ${
                hideTestPrep ? 'translate-x-5' : 'translate-x-0'
              }`}
            >
              {saving && <Loader2 className="h-3 w-3 animate-spin text-muted-foreground" />}
            </span>
          </button>
        </div>
      </CardContent>
    </Card>
  );
}
