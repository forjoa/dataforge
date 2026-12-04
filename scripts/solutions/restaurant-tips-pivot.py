df["tip_pct"] = df["tip"] / df["total_bill"] * 100
mean_tip_pct = df["tip_pct"].mean()
median_tip_pct = df["tip_pct"].median()
tip_pct_by_day = df.groupby("day")["tip_pct"].mean()
bill_by_time = df.groupby("time")["total_bill"].mean()
smoker_pivot = df.pivot_table(index="day", columns="smoker", values="tip_pct", aggfunc="mean")
top_tipper = df.loc[df["tip_pct"].idxmax()]
