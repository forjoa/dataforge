import pandas as pd

balance = df["Label"].value_counts(normalize=True)
top_users = df["User"].value_counts().head(10)
df["text_length"] = df["Text"].str.len()
length_stats = df.groupby("Label")["text_length"].describe()
df["date_parsed"] = pd.to_datetime(df["Date"].str.replace(" PDT", ""), format="%a %b %d %H:%M:%S %Y")
time_patterns = df.groupby(df["date_parsed"].dt.day_name())["Label"].apply(lambda s: (s == 4).mean())
url_pct = df["Text"].str.contains(r"http|www\.", regex=True).mean() * 100
mention_pct = df["Text"].str.contains("@").mean() * 100
