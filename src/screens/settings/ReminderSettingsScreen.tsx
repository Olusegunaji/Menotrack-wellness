import React, { useEffect, useState } from 'react';
import { Switch, Text, View } from 'react-native';
import { ScreenContainer } from '@/components/ScreenContainer';
import { SectionHeader } from '@/components/SectionHeader';
import { Card } from '@/components/Card';
import { Button } from '@/components/Button';
import { TimeField } from '@/components/DateTimeField';
import { useTheme } from '@/contexts/ThemeContext';
import { typography } from '@/constants/typography';
import { spacing } from '@/constants/spacing';
import { cancelDailyReminder, getDailyReminderSettings, scheduleDailyReminder } from '@/utils/notifications';

export function ReminderSettingsScreen() {
  const { theme } = useTheme();
  const [enabled, setEnabled] = useState(false);
  const [time, setTime] = useState(new Date());
  const [saving, setSaving] = useState(false);

  useEffect(() => {
    getDailyReminderSettings().then((settings) => {
      setEnabled(settings.enabled);
      const d = new Date();
      d.setHours(settings.hour, settings.minute, 0, 0);
      setTime(d);
    });
  }, []);

  const toggle = async (value: boolean) => {
    setSaving(true);
    setEnabled(value);
    if (value) {
      await scheduleDailyReminder(time.getHours(), time.getMinutes());
    } else {
      await cancelDailyReminder();
    }
    setSaving(false);
  };

  const applyTime = async (newTime: Date) => {
    setTime(newTime);
    if (enabled) {
      setSaving(true);
      await scheduleDailyReminder(newTime.getHours(), newTime.getMinutes());
      setSaving(false);
    }
  };

  return (
    <ScreenContainer>
      <SectionHeader title="Daily check-in" />
      <Card>
        <View style={{ flexDirection: 'row', justifyContent: 'space-between', alignItems: 'center' }}>
          <Text style={[typography.bodyMedium, { color: theme.text }]}>Remind me to log each day</Text>
          <Switch value={enabled} onValueChange={toggle} disabled={saving} trackColor={{ true: theme.primary }} />
        </View>
        {enabled ? (
          <View style={{ marginTop: spacing.md }}>
            <TimeField label="Reminder time" value={time} onChange={applyTime} />
            <Text style={[typography.caption, { color: theme.textMuted }]}>
              "How are you feeling today?" — a gentle nudge, not a demand.
            </Text>
          </View>
        ) : null}
      </Card>

      <SectionHeader title="Medication reminders" />
      <Card>
        <Text style={[typography.small, { color: theme.textSecondary }]}>
          Medication and HRT reminders are set per-medication. Go to Log → Medication &amp; HRT to add or edit dose
          times.
        </Text>
      </Card>
    </ScreenContainer>
  );
}
