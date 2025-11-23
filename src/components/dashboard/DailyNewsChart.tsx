import { View, Text, StyleSheet } from "react-native";
import { colors } from "~/src/theme/colors";
import { spacing } from "~/src/theme/spacing";
import type { AnalysisResult } from "~/src/services/news-service";

type DailyNewsChartProps = {
  data: AnalysisResult[];
};

type DailyCount = {
  date: string;
  count: number;
  label: string;
};

export const DailyNewsChart = ({ data }: DailyNewsChartProps) => {
  // Group news by date (last 7 days)
  const getLast7Days = (): DailyCount[] => {
    const days: DailyCount[] = [];
    const today = new Date();

    for (let i = 6; i >= 0; i--) {
      const date = new Date(today);
      date.setDate(date.getDate() - i);
      date.setHours(0, 0, 0, 0);

      const dateStr = date.toISOString().split("T")[0];
      const dayLabel =
        date.toLocaleDateString("en-US", { weekday: "short" }) || "???";

      // Count news for this day
      const count = data.filter((item) => {
        const itemDate = new Date(item.createdAt);
        itemDate.setHours(0, 0, 0, 0);
        return itemDate.toISOString().split("T")[0] === dateStr;
      }).length;

      days.push({ date: dateStr || "", count, label: dayLabel });
    }

    return days;
  };

  const dailyData = getLast7Days();
  const maxCount = Math.max(...dailyData.map((d) => d.count), 1);

  return (
    <View style={styles.container}>
      <View style={styles.header}>
        <Text style={styles.title}>📊 News Analyzed (Last 7 Days)</Text>
        <Text style={styles.total}>
          Total: {dailyData.reduce((sum, d) => sum + d.count, 0)}
        </Text>
      </View>

      <View style={styles.chart}>
        {/* Y-axis labels */}
        <View style={styles.yAxis}>
          <Text style={styles.yAxisLabel}>{maxCount}</Text>
          <Text style={styles.yAxisLabel}>{Math.floor(maxCount / 2)}</Text>
          <Text style={styles.yAxisLabel}>0</Text>
        </View>

        {/* Bars */}
        <View style={styles.barsContainer}>
          <View style={styles.bars}>
            {dailyData.map((day, index) => {
              const heightPercent =
                maxCount > 0 ? (day.count / maxCount) * 100 : 0;

              return (
                <View key={day.date} style={styles.barWrapper}>
                  <View style={styles.barContainer}>
                    {/* Count label */}
                    {day.count > 0 && (
                      <Text style={styles.countLabel}>{day.count}</Text>
                    )}

                    {/* Bar */}
                    <View
                      style={[
                        styles.bar,
                        {
                          height: `${heightPercent}%`,
                          backgroundColor:
                            index === 6
                              ? colors.accentPrimary
                              : colors.accentSecondary,
                        },
                      ]}
                    />
                  </View>

                  {/* Day label */}
                  <Text style={styles.dayLabel}>{day.label}</Text>
                </View>
              );
            })}
          </View>

          {/* Grid lines */}
          <View style={styles.gridLines}>
            {[0, 1, 2].map((i) => (
              <View key={i} style={styles.gridLine} />
            ))}
          </View>
        </View>
      </View>
    </View>
  );
};

const styles = StyleSheet.create({
  container: {
    backgroundColor: colors.card,
    borderRadius: 12,
    padding: spacing.md,
    shadowColor: "#000",
    shadowOffset: { width: 0, height: 2 },
    shadowOpacity: 0.1,
    shadowRadius: 4,
    elevation: 3,
    marginBottom: spacing.md,
  },
  header: {
    flexDirection: "row",
    justifyContent: "space-between",
    alignItems: "center",
    marginBottom: spacing.lg,
  },
  title: {
    fontSize: 16,
    fontWeight: "600",
    color: colors.textPrimary,
  },
  total: {
    fontSize: 14,
    fontWeight: "600",
    color: colors.accentPrimary,
  },
  chart: {
    flexDirection: "row",
    height: 150,
  },
  yAxis: {
    width: 30,
    justifyContent: "space-between",
    paddingRight: spacing.xs,
  },
  yAxisLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    textAlign: "right",
  },
  barsContainer: {
    flex: 1,
    position: "relative",
  },
  gridLines: {
    position: "absolute",
    top: 0,
    left: 0,
    right: 0,
    bottom: 20,
    justifyContent: "space-between",
  },
  gridLine: {
    height: 1,
    backgroundColor: colors.border,
  },
  bars: {
    flex: 1,
    flexDirection: "row",
    alignItems: "flex-end",
    justifyContent: "space-around",
    paddingBottom: 20,
  },
  barWrapper: {
    flex: 1,
    alignItems: "center",
    justifyContent: "flex-end",
  },
  barContainer: {
    flex: 1,
    width: "70%",
    justifyContent: "flex-end",
    alignItems: "center",
    position: "relative",
  },
  bar: {
    width: "100%",
    borderTopLeftRadius: 4,
    borderTopRightRadius: 4,
    minHeight: 2,
  },
  countLabel: {
    fontSize: 10,
    fontWeight: "600",
    color: colors.textSecondary,
    marginBottom: spacing.xs,
  },
  dayLabel: {
    fontSize: 11,
    color: colors.textSecondary,
    marginTop: spacing.xs,
  },
});
