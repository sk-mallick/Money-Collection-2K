import { useSettings } from '@/hooks/useStudents';
import { SettingsPageLoading } from '@/components/loading-skeletons';
import { HomeworkSettingsCard } from '@/components/settings/homework-settings-card';

export default function HomeworkSettingsPage() {
  const { settings, loading, refresh } = useSettings();

  if (loading && Object.keys(settings).length === 0) {
    return <SettingsPageLoading />;
  }

  return (
    <div className="page-enter space-y-6 p-4 md:p-6 w-full">
      <div className="border-b pb-4">
        <h1 className="text-xl sm:text-2xl font-bold tracking-tight">Homework Settings</h1>
        <p className="text-xs sm:text-sm text-muted-foreground mt-1">
          Configure evaluation tracks and display preferences for the Home Work Report section
        </p>
      </div>

      <div className="max-w-3xl">
        <HomeworkSettingsCard settings={settings} onUpdated={refresh} />
      </div>
    </div>
  );
}
