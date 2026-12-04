import numpy as np

quality_dist = df["quality"].value_counts().sort_index()
high_quality_pct = (df["quality"] >= 7).mean() * 100
means_by_quality = df.groupby("quality").mean()
correlation_with_quality = df.corr()["quality"].drop("quality")
alcohol_by_quality = df.groupby("quality")["alcohol"].mean()
df["quality_class"] = np.where(df["quality"] >= 7, "high", "low")
class_means = df.groupby("quality_class").mean(numeric_only=True)
df["acidity_ratio"] = df["volatile acidity"] / df["fixed acidity"]
acidity_by_quality = df.groupby("quality")["acidity_ratio"].mean()
